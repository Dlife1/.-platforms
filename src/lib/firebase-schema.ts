import { z } from 'zod';
import { Timestamp } from 'firebase-admin/firestore';

// artists collection
export const ArtistSchema = z.object({
  displayName: z.string(),
  email: z.string().email(),
  profilePicture: z.string().url(),
  monthlyListeners: z.number().default(0),
  totalStreams: z.number().default(0),
  totalMerchOrders: z.number().default(0),
  availableBalanceUSD: z.number().default(0),
  spotifyArtistId: z.string().optional(),
  appleMusicArtistId: z.string().optional(),
  youtubeChannelId: z.string().optional(),
  lastSpotifySync: z.string().optional(),
  lastAppleMusicSync: z.string().optional(),
  lastYouTubeSync: z.string().optional(),
});
export type Artist = z.infer<typeof ArtistSchema>;

// tracks collection
export const SonicFingerprintSchema = z.object({
  bpm: z.number(),
  key: z.string(),
  energy: z.number(),
  mood: z.string(),
});
export type SonicFingerprint = z.infer<typeof SonicFingerprintSchema>;

export const TrackSchema = z.object({
  artistId: z.string(),
  title: z.string(),
  storagePath: z.string(),
  artworkPath: z.string(),
  sonicFingerprint: SonicFingerprintSchema,
  lyricalTheme: z.string(),
});
export type Track = z.infer<typeof TrackSchema>;

// missions collection
export const MissionSchema = z.object({
  artistId: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.enum(['Active', 'Success', 'Pending']),
  timestamp: z.instanceof(Timestamp),
});
export type Mission = z.infer<typeof MissionSchema>;
