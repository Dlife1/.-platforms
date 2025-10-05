'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing the digital music landscape to identify opportunities for playlist placements and discover untapped audience segments.
 *
 * - analyzeDigitalLandscape - A function that initiates the analysis process.
 * - AnalyzeDigitalLandscapeInput - The input type for the analyzeDigitalLandscape function.
 * - AnalyzeDigitalLandscapeOutput - The return type for the analyzeDigitalLandscape function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const AnalyzeDigitalLandscapeInputSchema = z.object({
  artistName: z.string().describe('The name of the artist.'),
  musicGenre: z.string().describe('The genre of the artist\u0027s music.'),
  currentReach: z
    .string()
    .describe(
      'The current reach of the artist in terms of followers, listeners, etc.'
    ),
  recentReleases: z
    .string()
    .describe('Information about the artist\u0027s recent music releases.'),
});
export type AnalyzeDigitalLandscapeInput = z.infer<
  typeof AnalyzeDigitalLandscapeInputSchema
>;

const AnalyzeDigitalLandscapeOutputSchema = z.object({
  playlistOpportunities: z
    .array(z.string())
    .describe('Potential playlist placement opportunities.'),
  untappedAudiences: z
    .array(z.string())
    .describe('Untapped audience segments for the artist.'),
  recommendations: z
    .string()
    .describe('Recommendations for reaching new audience segments'),
});
export type AnalyzeDigitalLandscapeOutput = z.infer<
  typeof AnalyzeDigitalLandscapeOutputSchema
>;

export async function analyzeDigitalLandscape(
  input: AnalyzeDigitalLandscapeInput
): Promise<AnalyzeDigitalLandscapeOutput> {
  return analyzeDigitalLandscapeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeDigitalLandscapePrompt',
  input: {schema: AnalyzeDigitalLandscapeInputSchema},
  output: {schema: AnalyzeDigitalLandscapeOutputSchema},
  prompt: `You are an AI assistant that helps musicians identify opportunities for growth in the digital music landscape.

  Given the following information about an artist, analyze the digital landscape to identify potential playlist placement opportunities and untapped audience segments. Provide recommendations for reaching these new audience segments.

  Artist Name: {{{artistName}}}
  Music Genre: {{{musicGenre}}}
  Current Reach: {{{currentReach}}}
  Recent Releases: {{{recentReleases}}}

  Format the output as a JSON object with the following keys:
  - playlistOpportunities: An array of potential playlist placement opportunities.
  - untappedAudiences: An array of untapped audience segments for the artist.
  - recommendations: Recommendations for reaching new audience segments.
  `,
});

const analyzeDigitalLandscapeFlow = ai.defineFlow(
  {
    name: 'analyzeDigitalLandscapeFlow',
    inputSchema: AnalyzeDigitalLandscapeInputSchema,
    outputSchema: AnalyzeDigitalLandscapeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
