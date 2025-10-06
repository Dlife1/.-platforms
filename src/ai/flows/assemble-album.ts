'use server';
/**
 * @fileOverview An AI flow to assemble an album from a list of tracks.
 *
 * - assembleAlbum - A function that orchestrates album creation.
 * - AssembleAlbumInput - The input type for the assembleAlbum function.
 * - AssembleAlbumOutput - The return type for the assembleAlbum function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import * as admin from 'firebase-admin';
import { TrackSchema } from '@/lib/firebase-schema';

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`,
    });
}
const db = admin.firestore();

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

const albumPrompt = ai.definePrompt({
    name: 'assembleAlbumPrompt',
    input: { schema: z.object({ tracks: z.array(TrackSchema) }) },
    output: { schema: z.object({ title: z.string(), newNames: z.array(z.string()) }) },
    prompt: `You are an expert A&R and album producer. Based on the following tracks, their moods, and lyrical themes, generate a cohesive album title and a new, more marketable name for each track. Ensure the number of new names matches the number of tracks provided.

Tracks:
{{#each tracks}}
- Title: {{{this.title}}}, Mood: {{{this.sonicFingerprint.mood}}}, Theme: {{{this.lyricalTheme}}}
{{/each}}
`,
});

export const assembleAlbum = ai.defineFlow(
  {
    name: 'assembleAlbum',
    inputSchema: AssembleAlbumInputSchema,
    outputSchema: AssembleAlbumOutputSchema,
  },
  async ({ trackIds }) => {
    const trackDocs = await Promise.all(trackIds.map(id => db.collection('tracks').doc(id).get()));
    const tracks = trackDocs.map(doc => TrackSchema.parse(doc.data()));

    const { output } = await albumPrompt({ tracks });
    if (!output) {
      throw new Error('Failed to generate album details from AI.');
    }

    const { title, newNames } = output;
    
    // Sort tracks by energy for a dynamic sequence
    const sortedTracks = [...tracks].sort((a, b) => a.sonicFingerprint.energy - b.sonicFingerprint.energy);

    const tracklist = sortedTracks.map((track, index) => ({
        originalId: trackDocs[tracks.indexOf(track)].id,
        newName: newNames[tracks.indexOf(track)] || track.title, // Fallback to original title
        sequence: index + 1,
    }));
    
    // Generate AI artwork
    const artworkGenerationPromises = Array(4).fill(null).map(async (_, index) => {
        const { media } = await ai.generate({
            model: 'googleai/imagen-4.0-fast-generate-001',
            prompt: `Generate an abstract, vibrant album cover for a music album titled "${title}". The style should be modern and minimalist, with a mix of electric blue, vibrant purple, and dark grey. Hint: ${tracks.map(t => t.sonicFingerprint.mood).join(', ')}. Variation ${index + 1}.`,
        });
        if (!media.url) throw new Error('Artwork generation failed');
        return media.url;
    });

    const artworkUrls = await Promise.all(artworkGenerationPromises);

    return {
      albumTitle: title,
      tracklist,
      artworkUrls,
    };
  }
);
