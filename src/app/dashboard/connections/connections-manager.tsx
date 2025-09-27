'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Link, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '@/components/firebase-provider';
import { useDocumentData } from 'react-firebase-hooks/firestore';
import { doc } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from '@/components/ui/skeleton';

const ServiceConnectionCard = ({
  title,
  description,
  icon,
  isConnected,
  onConnect,
  loading,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  isConnected: boolean | undefined;
  onConnect: () => void;
  loading: boolean;
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="font-headline flex items-center gap-2">
            {icon}
            {title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {loading ? (
            <Skeleton className="h-6 w-24" />
        ) : (
            <Badge variant={isConnected ? 'default' : 'secondary'} className={isConnected ? "bg-green-500/20 text-green-400 border-green-500/30" : ""}>
                {isConnected ? <CheckCircle className="mr-1 h-3 w-3" /> : <XCircle className="mr-1 h-3 w-3" />}
                {isConnected ? 'Connected' : 'Not Connected'}
            </Badge>
        )}
      </CardHeader>
      <CardContent>
        <Button onClick={onConnect} disabled={loading || isConnected}>
          {isConnected ? 'Sync Data' : `Connect to ${title}`}
          <Link className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
};

export function ConnectionsManager() {
    const { user } = useAuth();
    const artistDocRef = user ? doc(db, 'artists', user.uid) : null;
    const [artistData, artistLoading] = useDocumentData(artistDocRef);

    // These would eventually be replaced by real auth logic
    const [spotifyConnected, setSpotifyConnected] = useState(false);
    const [appleMusicConnected, setAppleMusicConnected] = useState(false);
    const [youtubeConnected, setYoutubeConnected] = useState(false);

    useEffect(() => {
        if (artistData) {
            setSpotifyConnected(!!artistData.spotifyArtistId);
            setAppleMusicConnected(!!artistData.appleMusicArtistId);
            setYoutubeConnected(!!artistData.youtubeChannelId);
        }
    }, [artistData]);


  const handleConnectSpotify = () => {
    console.log('Initiating Spotify connection...');
    // Real logic would go here
  };

  const handleConnectAppleMusic = () => {
    console.log('Initiating Apple Music connection...');
     // Real logic would go here
  };

  const handleConnectYouTube = () => {
    console.log('Initiating YouTube connection...');
     // Real logic would go here
  };

  return (
    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
      <ServiceConnectionCard
        title="Spotify"
        description="Sync your Spotify for Artists data, including streams and listener demographics."
        icon={<Icons.logo className="w-6 h-6 text-green-500" />}
        isConnected={spotifyConnected}
        onConnect={handleConnectSpotify}
        loading={artistLoading}
      />
      <ServiceConnectionCard
        title="Apple Music"
        description="Connect your Apple Music for Artists profile to import your analytics."
        icon={<Icons.logo className="w-6 h-6 text-red-500" />}
        isConnected={appleMusicConnected}
        onConnect={handleConnectAppleMusic}
        loading={artistLoading}
      />
      <ServiceConnectionCard
        title="YouTube"
        description="Link your official artist channel to analyze video performance and subscribers."
        icon={<Icons.logo className="w-6 h-6 text-blue-500" />}
        isConnected={youtubeConnected}
        onConnect={handleConnectYouTube}
        loading={artistLoading}
      />
    </div>
  );
}
