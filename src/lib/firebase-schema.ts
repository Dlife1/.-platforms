
import { z } from 'zod';
import { Timestamp } from 'firebase-admin/firestore';

// artists collection
export const ArtistSchema = z.object({
  displayName: z.string(),
  email: z.string().email(),
  profilePicture: z.string().url(),
  website: z.string().url().optional(),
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
  spotifyGenres: z.array(z.string()).optional(),
  spotifyPopularity: z.number().optional(),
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

const MetadataSchema = z.object({
  coreAnalysis: z.object({
    content: z.string(),
    technical: z.string(),
    structural: z.string(),
  }),
  semanticEnrichment: z.object({
    titles: z.array(z.string()),
    tags: z.array(z.string()),
  }),
  forwardThinkingLayers: z.object({
    accessibility: z.string(),
    ethicalProvenance: z.string(),
  }),
  opportunityAnalysis: z.object({
    collaborationSuggestion: z.string(),
    targetAudience: z.string(),
    strategicPlaylisting: z.array(z.string()),
  }),
  jsonLd: z.string(), // Store the JSON-LD as a stringified object
  associatedMedia: z.array(z.string()).optional(), // Array of stringified JSON-LD for related media
});

export const TrackSchema = z.object({
  artistId: z.string(),
  artistName: z.string(),
  title: z.string(),
  storagePath: z.string(),
  artworkPath: z.string(),
  sonicFingerprint: SonicFingerprintSchema,
  lyricalTheme: z.string(),
  metadata: MetadataSchema.optional(),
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

// youtube_opportunities collection
export const YouTubeOpportunitySchema = z.object({
  channelId: z.string(),
  channelTitle: z.string(),
  videoId: z.string(),
  videoTitle: z.string(),
  videoDescription: z.string(),
  publishedAt: z.string(),
  viewCount: z.number(),
  subscriberCount: z.number(),
  relevanceScore: z.number(),
  pitchStatus: z.enum(['Identified', 'Sent', 'Viewed', 'Replied', 'Placed']).default('Identified'),
  artistId: z.string(),
  matchedTrackId: z.string(),
});
export type YouTubeOpportunity = z.infer<typeof YouTubeOpportunitySchema>;

// debrief_reports collection
const PioneerCohortSchema = z.object({
  artistID: z.string(),
  name: z.string(),
  status: z.string(),
  keySuccess: z.string(),
});

const KeyMetricsSchema = z.object({
  totalStreams: z.number(),
  monthlyListeners: z.number(),
  totalMerchOrders: z.number(),
  combinedRevenueUSD: z.number(),
});

const UpcomingMissionsSchema = z.object({
  missionName: z.string(),
  targetDate: z.string(),
  description: z.string(),
});

export const DebriefSchema = z.object({
  projectID: z.string(),
  debriefTimestamp: z.string(),
  operationalHub: z.string(),
  currentStrategicDirective: z.string(),
  pioneerCohort: z.array(PioneerCohortSchema),
  keyMetrics_Pioneer01: KeyMetricsSchema,
  upcomingMissions: z.array(UpcomingMissionsSchema),
});
export type DebriefData = z.infer<typeof DebriefSchema>;


// assemble-album flow
export const AssembleAlbumInputSchema = z.object({
  trackIds: z.array(z.string()).min(1, 'At least one track ID is required.'),
});
export type AssembleAlbumInput = z.infer<typeof AssembleAlbumInputSchema>;

export const AssembleAlbumOutputSchema = z.object({
  albumTitle: z.string(),
  tracklist: z.array(z.object({
    originalId: z.string(),
    newName: z.string(),
    sequence: z.number(),
  })),
  artworkUrls: z.array(z.string().url()),
});
export type AssembleAlbumOutput = z.infer<typeof AssembleAlbumOutputSchema>;

// execute-payout flow
export const ExecutePayoutInputSchema = z.object({
    artistId: z.string(),
    recipient: z.string(),
    amount: z.number().positive(),
    intentMandateId: z.string(),
    cartMandateId: z.string(),
});
export type ExecutePayoutInput = z.infer<typeof ExecutePayoutInputSchema>;

export const ExecutePayoutOutputSchema = z.object({
    transactionId: z.string(),
    newBalance: z.number(),
});
export type ExecutePayoutOutput = z.infer<typeof ExecutePayoutOutputSchema>;
