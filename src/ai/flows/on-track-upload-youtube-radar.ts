
'use server';

/**
 * @fileOverview A flow triggered on track upload to scan YouTube for placement opportunities.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { YouTubeOpportunitySchema, TrackSchema } from '@/lib/firebase-schema';

const OnTrackUploadYouTubeRadarInputSchema = z.object({
  artistId: z.string(),
  trackId: z.string(),
  track: TrackSchema,
});
export type OnTrackUploadYouTubeRadarInput = z.infer<typeof OnTrackUploadYouTubeRadarInputSchema>;

const YouTubeOpportunityOutputSchema = z.object({
  opportunities: z.array(z.object({
    channelId: z.string().describe("The YouTube channel ID, e.g., 'UC-FQUIVQ-bZiefz51d8P9AAF'"),
    channelTitle: z.string().describe("The title of the YouTube channel, e.g., 'Lofi Girl'"),
    videoId: z.string().describe("A representative video ID from the channel, e.g., '5qap5aO4i9A'"),
    videoTitle: z.string().describe("The title of the video."),
    subscriberCount: z.number().int().describe("Estimated subscriber count, e.g., 13900000"),
    relevanceScore: z.number().min(0).max(1).describe("A score from 0.0 to 1.0 indicating relevance to the artist's track."),
  })),
});

const youtubeRadarPrompt = ai.definePrompt({
  name: 'youtubeRadarPrompt',
  input: { schema: TrackSchema },
  output: { schema: YouTubeOpportunityOutputSchema },
  prompt: `You are an AI A&R scout specializing in YouTube. Your task is to identify 5 high-potential YouTube channels for music placement based on an artist's new track.

Analyze the following track data:
- Title: {{{title}}}
- Artist: {{{artistName}}}
- Lyrical Theme: {{{lyricalTheme}}}
- Sonic Fingerprint (Mood, Energy, BPM): {{{sonicFingerprint.mood}}}, {{{sonicFingerprint.energy}}}, {{{sonicFingerprint.bpm}}} BPM
- Tags: {{#each metadata.semanticEnrichment.tags}}{{{this}}}{{/each}}

Based on this data, simulate a search for influential YouTube channels (music curators, streamers, vloggers) that would be a great fit for this track.

For each of the 5 channels you identify, provide:
- A realistic but fictional channel ID and title.
- A representative video ID and title from that channel.
- An estimated subscriber count.
- A relevance score (0.0 to 1.0) explaining how well the track fits the channel's vibe and audience.

Return the data as a valid JSON object.
`,
});

export const onTrackUploadYouTubeRadar = ai.defineFlow(
  {
    name: 'onTrackUploadYouTubeRadar',
    inputSchema: OnTrackUploadYouTubeRadarInputSchema,
    outputSchema: z.void(),
  },
  async ({ artistId, trackId, track }) => {
    console.log(`[YouTube Radar] Scanning for opportunities for track ${trackId}`);
    
    // In a real system, we'd call the YouTube API. Here, we use an AI prompt to simulate it.
    const { output } = await youtubeRadarPrompt(track);

    if (!output || output.opportunities.length === 0) {
      console.log(`[YouTube Radar] No opportunities found for track ${trackId}`);
      return;
    }

    const db = getFirebaseAdminDb();
    const batch = db.batch();

    output.opportunities.forEach(opp => {
      const opportunityDoc = db.collection('youtube_opportunities').doc();
      const opportunityData = YouTubeOpportunitySchema.parse({
        ...opp,
        videoDescription: 'Simulated description from AI.', // Placeholder
        publishedAt: new Date().toISOString(), // Placeholder
        viewCount: Math.floor(opp.subscriberCount * 2.5), // Placeholder
        artistId: artistId,
        matchedTrackId: trackId,
        pitchStatus: 'Identified',
      });
      batch.set(opportunityDoc, opportunityData);
    });

    await batch.commit();
    console.log(`[YouTube Radar] Created ${output.opportunities.length} opportunities for track ${trackId}`);
  }
);
