
'use server';
/**
 * @fileOverview Spotify API tool for Genkit.
 *
 * - getArtistDetails - A tool that fetches details for a given Spotify artist ID.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ArtistDetailsInputSchema = z.object({
  accessToken: z.string(),
  artistId: z.string(),
});

const ArtistDetailsOutputSchema = z.object({
    id: z.string(),
    name: z.string(),
    genres: z.array(z.string()),
    popularity: z.number(),
    followers: z.object({
        total: z.number(),
    })
});

export const getArtistDetails = ai.defineTool(
  {
    name: 'getArtistDetails',
    description: 'Fetches details for a specific artist from the Spotify API.',
    inputSchema: ArtistDetailsInputSchema,
    outputSchema: ArtistDetailsOutputSchema,
  },
  async ({ accessToken, artistId }) => {
    const response = await fetch(`https://api.spotify.com/v1/artists/${artistId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Spotify API error: ${error.error.message}`);
    }

    const data = await response.json();
    return ArtistDetailsOutputSchema.parse(data);
  }
);
