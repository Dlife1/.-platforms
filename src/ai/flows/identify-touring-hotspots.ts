'use server';
/**
 * @fileOverview Identifies and prioritizes cities and venues for future tours based on data analysis.
 *
 * - identifyTouringHotspots - A function that initiates the analysis.
 * - IdentifyTouringHotspotsInput - The input type for the function.
 * - IdentifyTouringHotspotsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const IdentifyTouringHotspotsInputSchema = z.object({
  artistName: z.string().describe('The name of the artist.'),
  genre: z.string().describe('The primary genre of the artist.'),
  listenerDataFile: z.string().describe('A path or link to a file (e.g., CSV) containing listener data by location.'),
  socialEngagementData: z.string().describe('A summary of social media engagement by location.'),
  targetAudience: z.string().describe('A description of the target audience demographic.'),
  venueSizePreference: z.string().describe('The preferred size of venues (e.g., small clubs, large theaters).'),
  shazamDataLink: z.string().url().describe('A link to Shazam data.'),
});
export type IdentifyTouringHotspotsInput = z.infer<typeof IdentifyTouringHotspotsInputSchema>;

export const IdentifyTouringHotspotsOutputSchema = z.object({
  topHotspots: z.array(z.object({
    city: z.string(),
    country: z.string(),
    reasoning: z.string().describe('Justification for why this city is a hotspot, citing data points.'),
    suggestedVenues: z.array(z.string()).describe('A list of 2-3 specific venue suggestions in that city.'),
    tier: z.enum(['Primary', 'Secondary', 'Emerging']).describe('The priority tier for this market.'),
  })).describe('A list of the top 5 recommended cities for touring.'),
});
export type IdentifyTouringHotspotsOutput = z.infer<typeof IdentifyTouringHotspotsOutputSchema>;

export async function identifyTouringHotspots(input: IdentifyTouringHotspotsInput) {
  return identifyTouringHotspotsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyTouringHotspotsPrompt',
  input: { schema: IdentifyTouringHotspotsInputSchema },
  output: { schema: IdentifyTouringHotspotsOutputSchema },
  prompt: `You are a data-driven tour strategist and booking agent. Analyze the provided artist data to identify and prioritize the top 5 touring hotspots.

For each hotspot, provide the city, country, a detailed reasoning citing the data provided, a list of 2-3 suggested venues that match the artist's preference, and a priority tier ('Primary', 'Secondary', or 'Emerging').

- Artist Name: {{{artistName}}}
- Genre: {{{genre}}}
- Listener Data Source: {{{listenerDataFile}}}
- Social Engagement Summary: {{{socialEngagementData}}}
- Target Audience: {{{targetAudience}}}
- Venue Size Preference: {{{venueSizePreference}}}
- Shazam Data: {{{shazamDataLink}}}

Synthesize this information to find cities with high concentrations of listeners, strong social media engagement, and favorable market trends.
`,
});

const identifyTouringHotspotsFlow = ai.defineFlow(
  {
    name: 'identifyTouringHotspotsFlow',
    inputSchema: IdentifyTouringHotspotsInputSchema,
    outputSchema: IdentifyTouringHotspotsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
