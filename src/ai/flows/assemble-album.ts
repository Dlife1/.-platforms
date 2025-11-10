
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
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { TrackSchema, AssembleAlbumInputSchema, AssembleAlbumOutputSchema, type AssembleAlbumInput, type AssembleAlbumOutput } from '@/lib/firebase-schema';

export type { AssembleAlbumInput, AssembleAlbumOutput };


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

const assembleAlbumFlow = ai.defineFlow(
  {
    name: 'assembleAlbum',
    inputSchema: AssembleAlbumInputSchema,
    outputSchema: AssembleAlbumOutputSchema,
  },
  async ({ trackIds }) => {
    const db = getFirebaseAdminDb();
    const trackDocs = await Promise.all(trackIds.map(id => db.collection('tracks').doc(id).get()));
    const tracksWithIds = trackDocs.map(doc => ({ id: doc.id, data: TrackSchema.parse(doc.data()) }));
    const tracks = tracksWithIds.map(t => t.data);

    const { output } = await albumPrompt({ tracks });
    if (!output) {
      throw new Error('Failed to generate album details from AI.');
    }

    const { title, newNames } = output;
    
    // Sort tracks by energy for a dynamic sequence
    const sortedTracksWithIds = [...tracksWithIds].sort((a, b) => a.data.sonicFingerprint.energy - b.data.sonicFingerprint.energy);

    const tracklist = sortedTracksWithIds.map((trackWithId, index) => {
        // Find the original index of the sorted track to get the correct new name
        const originalIndex = tracksWithIds.findIndex(t => t.id === trackWithId.id);
        return {
            originalId: trackWithId.id,
            newName: newNames[originalIndex] || trackWithId.data.title, // Fallback to original title
            sequence: index + 1,
        };
    });
    
    // Generate AI artwork
    const artworkGenerationPromises = Array(4).fill(null).map(async (_, index) => {
        const { media } = await ai.generate({
            model: 'googleai/imagen-4.0-fast-generate-001',
            prompt: `Generate an abstract, vibrant album cover for a music album titled "${title}". The style should be modern and minimalist, with a mix of electric blue, vibrant purple, and dark grey. Hint: ${tracks.map(t => t.sonicFingerprint.mood).join(', ')}. Variation ${index + 1}.`,
        });
        if (!media?.url) throw new Error('Artwork generation failed');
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

export async function assembleAlbum(input: AssembleAlbumInput): Promise<AssembleAlbumOutput> {
  return assembleAlbumFlow(input);
}
