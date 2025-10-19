'use server';
/**
 * @fileOverview Discovers potential collaboration opportunities with other artists, producers, or influencers.
 *
 * - discoverCollaborationOpportunities - A function that initiates the discovery process.
 * - DiscoverCollaborationOpportunitiesInput - The input type for the function.
 * - DiscoverCollaborationOpportunitiesOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const DiscoverCollaborationOpportunitiesInputSchema = z.object({
  artistName: z.string().describe('The name of the artist seeking collaboration.'),
  artistMusicalStyle: z.string().describe('Detailed description of the artist\'s musical style, genre, and unique sound.'),
  artistAudienceDemographics: z.string().describe('Description of the artist\'s primary audience demographics (age, gender, location).'),
  desiredCollaborationType: z.string().describe('The type of collaboration desired (e.g., vocal feature, co-writing, producer).'),
  pastCollaborators: z.array(z.string()).describe('A list of artists they have worked with in the past.'),
  spotifyArtistURI: z.string().describe('The Spotify URI for the artist.'),
});
export type DiscoverCollaborationOpportunitiesInput = z.infer<typeof DiscoverCollaborationOpportunitiesInputSchema>;

export const DiscoverCollaborationOpportunitiesOutputSchema = z.object({
  suggestions: z.array(z.object({
    suggestedArtistName: z.string(),
    collaborationType: z.string().describe('e.g., Vocal Feature, Production, Co-write'),
    synergyRationale: z.string().describe('A detailed explanation of why this collaboration would be a good fit, covering musical style, audience overlap, and career trajectory.'),
    fitScore: z.number().min(0).max(100).describe('A score from 0-100 indicating the strength of the match.'),
  })).describe('A list of top 3-5 collaboration suggestions.'),
});
export type DiscoverCollaborationOpportunitiesOutput = z.infer<typeof DiscoverCollaborationOpportunitiesOutputSchema>;

export async function discoverCollaborationOpportunities(input: DiscoverCollaborationOpportunitiesInput) {
  return discoverCollaborationOpportunitiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'discoverCollaborationOpportunitiesPrompt',
  input: { schema: DiscoverCollaborationOpportunitiesInputSchema },
  output: { schema: DiscoverCollaborationOpportunitiesOutputSchema },
  prompt: `You are an expert A&R and music industry strategist. Your task is to identify high-potential collaboration opportunities for an artist.

Analyze the following artist profile and generate a list of 3-5 synergistic collaboration suggestions. For each suggestion, provide the artist's name, the type of collaboration, a detailed rationale for the partnership, and a "fit score" out of 100.

- Artist Name: {{{artistName}}}
- Musical Style: {{{artistMusicalStyle}}}
- Audience Demographics: {{{artistAudienceDemographics}}}
- Desired Collaboration Type: {{{desiredCollaborationType}}}
- Past Collaborators: {{#each pastCollaborators}}{{{this}}}{{/each}}
- Spotify URI: {{{spotifyArtistURI}}}

Your analysis should consider musical compatibility, audience overlap, and potential for cross-promotion and career growth.
`,
});


const discoverCollaborationOpportunitiesFlow = ai.defineFlow(
  {
    name: 'discoverCollaborationOpportunitiesFlow',
    inputSchema: DiscoverCollaborationOpportunitiesInputSchema,
    outputSchema: DiscoverCollaborationOpportunitiesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
