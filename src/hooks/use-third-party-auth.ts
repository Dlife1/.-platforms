
'use client';

import { useState, useEffect, useCallback } from 'react';
import { User } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import type { Artist } from '@/lib/firebase-schema';
import { useToast } from './use-toast';
import { getSpotifyArtistDetailsAction } from '@/app/actions';

declare global {
  interface Window {
    MusicKit: any;
    google: any;
  }
}

const SPOTIFY_CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;
const APPLE_MUSIC_TOKEN = process.env.NEXT_PUBLIC_APPLE_MUSIC_DEVELOPER_TOKEN;
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const REDIRECT_URI = process.env.NEXT_PUBLIC_REDIRECT_URI || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');


// --- PKCE HELPER FUNCTIONS --- //
const generateRandomString = (length: number) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(values).map(x => possible[x % possible.length]).join('');
};

const sha256 = async (plain: string) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return window.crypto.subtle.digest('SHA-256', data);
};

const base64encode = (input: ArrayBuffer) => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

export function useThirdPartyAuth(user: User | null, artistData: Artist | undefined) {
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [appleMusicConnected, setAppleMusicConnected] = useState(false);
  const [youtubeConnected, setYoutubeConnected] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (artistData === undefined) {
      // Still loading, do nothing
      setAuthLoading(true);
      return;
    }
    
    setSpotifyConnected(!!artistData?.spotifyArtistId);
    setAppleMusicConnected(!!artistData?.appleMusicArtistId);
    setYoutubeConnected(!!artistData?.youtubeChannelId);
    setAuthLoading(false);
    
  }, [artistData]);


  // --- GENERAL SYNC FUNCTION --- //
  const syncToFirestore = useCallback(async (uid: string, data: Partial<Artist>, serviceName: 'Spotify' | 'Apple Music' | 'YouTube') => {
    if (!uid || !data || !db) return;
    const artistRef = doc(db, 'artists', uid);
    try {
      const docSnap = await getDoc(artistRef);
      const currentData = docSnap.exists() ? docSnap.data() as Artist : { monthlyListeners: 0, totalStreams: 0 };
      
      const newData: Partial<Artist> = {
        ...data,
        monthlyListeners: Math.max(currentData.monthlyListeners || 0, data.monthlyListeners || 0),
        totalStreams: (currentData.totalStreams || 0) + (data.totalStreams || 0),
      };

      await setDoc(artistRef, newData, { merge: true });
      toast({ title: `${serviceName} Sync Successful`, description: `Your ${serviceName} data has been updated.` });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Firestore Sync Failed', description: error.message });
    }
  }, [toast]);

  // --- SPOTIFY LOGIC --- //
  const handleConnectSpotify = async () => {
    if (!SPOTIFY_CLIENT_ID || !REDIRECT_URI) {
        toast({ variant: 'destructive', title: 'Configuration Error', description: 'Spotify client ID or Redirect URI is not set.' });
        return;
    }
    setAuthLoading(true);
    const codeVerifier = generateRandomString(64);
    const codeChallenge = await sha256(codeVerifier).then(base64encode);
    window.sessionStorage.setItem('spotify_code_verifier', codeVerifier);

    const scope = 'user-read-private user-read-email user-follow-read';
    const params = new URLSearchParams({
        response_type: 'code',
        client_id: SPOTIFY_CLIENT_ID,
        scope: scope,
        redirect_uri: REDIRECT_URI,
        code_challenge_method: 'S256',
        code_challenge: codeChallenge,
    });

    window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
  };

  const exchangeSpotifyCode = useCallback(async (code: string) => {
    setAuthLoading(true);
    const codeVerifier = window.sessionStorage.getItem('spotify_code_verifier');
    if (!codeVerifier || !user || !REDIRECT_URI) {
        toast({ variant: 'destructive', title: 'Spotify Auth Error', description: 'Code verifier, user, or Redirect URI not found.' });
        setAuthLoading(false);
        return;
    }

    try {
        const res = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: SPOTIFY_CLIENT_ID!,
                grant_type: 'authorization_code',
                code,
                redirect_uri: REDIRECT_URI,
                code_verifier: codeVerifier,
            }),
        });

        const data = await res.json();
        if (data.error || !data.access_token) throw new Error(data.error_description || 'Failed to get access token.');
        const accessToken = data.access_token;
        
        const followedArtistsRes = await fetch('https://api.spotify.com/v1/me/following?type=artist&limit=1', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        const followedArtistsData = await followedArtistsRes.json();
        if (followedArtistsData.error) throw new Error(followedArtistsData.error.message);
        if (!followedArtistsData.artists.items.length) {
            throw new Error("No followed artists found on your Spotify account. Please follow your artist profile to connect.");
        }
        
        const artistId = followedArtistsData.artists.items[0].id;
        
        const artistDetailsResult = await getSpotifyArtistDetailsAction({ accessToken, artistId });
        
        if (artistDetailsResult.error || !artistDetailsResult.success) {
            throw new Error(artistDetailsResult.error || "Failed to fetch artist details from Genkit tool.");
        }

        const artistDetails = artistDetailsResult.success;

        const syncData: Partial<Artist> = {
            spotifyArtistId: artistDetails.id,
            monthlyListeners: artistDetails.followers.total,
            spotifyGenres: artistDetails.genres,
            spotifyPopularity: artistDetails.popularity,
            lastSpotifySync: new Date().toISOString(),
        };

        await syncToFirestore(user.uid, syncData, 'Spotify');
        setSpotifyConnected(true);

    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Spotify Sync Failed', description: error.message });
    } finally {
        window.sessionStorage.removeItem('spotify_code_verifier');
        setAuthLoading(false);
    }
  }, [user, syncToFirestore, toast]);

  // --- APPLE MUSIC LOGIC --- //
  const handleConnectAppleMusic = async () => {
    if (!APPLE_MUSIC_TOKEN) {
        toast({ variant: 'destructive', title: 'Configuration Error', description: 'Apple Music developer token is not set.' });
        return;
    }
    if (!window.MusicKit) {
        toast({ variant: 'destructive', title: 'SDK Error', description: 'Apple MusicKit JS not loaded.' });
        return;
    }
    setAuthLoading(true);
    try {
        const music = window.MusicKit.configure({
            developerToken: APPLE_MUSIC_TOKEN,
            app: { name: 'LinkZ', build: '1.0' },
        });

        await music.authorize();
        
        // MusicKit doesn't directly expose artist ID or stats in the same way.
        // This would require a more complex server-side implementation with Apple's APIs.
        // For now, we'll just mark as connected.
        const syncData: Partial<Artist> = {
            appleMusicArtistId: 'apple_music_connected', // Placeholder
            lastAppleMusicSync: new Date().toISOString(),
        };
        if(user) await syncToFirestore(user.uid, syncData, 'Apple Music');
        setAppleMusicConnected(true);

    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Apple Music Auth Failed', description: error.message });
    } finally {
        setAuthLoading(false);
    }
  };

  // --- YOUTUBE LOGIC --- //
  const handleConnectYouTube = () => {
    if (!GOOGLE_CLIENT_ID) {
        toast({ variant: 'destructive', title: 'Configuration Error', description: 'Google client ID is not set.' });
        return;
    }
    if (!window.google?.accounts?.oauth2) {
        toast({ variant: 'destructive', title: 'SDK Error', description: 'Google Identity Services not loaded.' });
        return;
    }
    setAuthLoading(true);
    try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: 'https://www.googleapis.com/auth/youtube.readonly',
            callback: async (tokenResponse: any) => {
                if (tokenResponse.error) {
                    throw new Error(tokenResponse.error);
                }
                const res = await fetch('https://www.googleapis.com/youtube/v3/channels?part=statistics&mine=true', {
                    headers: { 'Authorization': `Bearer ${tokenResponse.access_token}` }
                });
                const channelData = await res.json();
                if (channelData.error) throw new Error(channelData.error.message);
                if (!channelData.items || channelData.items.length === 0) throw new Error('No YouTube channel found for this account.');

                const stats = channelData.items[0].statistics;
                const syncData: Partial<Artist> = {
                    youtubeChannelId: channelData.items[0].id,
                    monthlyListeners: Math.floor(parseInt(stats.subscriberCount) * 0.1), // Demo estimation
                    totalStreams: parseInt(stats.viewCount),
                    lastYouTubeSync: new Date().toISOString(),
                };
                if(user) await syncToFirestore(user.uid, syncData, 'YouTube');
                setYoutubeConnected(true);
                setAuthLoading(false);
            },
        });
        tokenClient.requestAccessToken();
    } catch(error: any) {
        toast({ variant: 'destructive', title: 'YouTube Auth Failed', description: error.message });
        setAuthLoading(false);
    }
  };

  // --- HANDLE SPOTIFY CALLBACK --- //
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');

    if (code && !state && REDIRECT_URI) { // Assuming Spotify is the only one using a `code` param for now
      exchangeSpotifyCode(code);
      // Clean up URL
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('code');
      window.history.replaceState({}, '', newUrl.toString());
    }
  }, [exchangeSpotifyCode]);

  return { 
    spotifyConnected, 
    appleMusicConnected, 
    youtubeConnected,
    authLoading,
    handleConnectSpotify,
    handleConnectAppleMusic,
    handleConnectYouTube
  };
}
