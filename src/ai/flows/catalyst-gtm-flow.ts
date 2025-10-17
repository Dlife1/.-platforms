'use server';
/**
 * @fileOverview A Genkit flow to generate a Go-To-Market (GTM) strategy brief for an artist's new release.
 *
 * This flow, named "Catalyst," acts as an AI Music Strategist. It orchestrates several other
 * specialized flows to convert raw artist and market data into an actionable, multi-stage GTM plan.
 *
 * - catalystGtmStrategy - The main function that orchestrates the GTM strategy generation.
 * - CatalystGtmStrategyInput - The input type for the catalystGtmStrategy function.
 * - CatalystGtmStrategyOutput - The return type for the catalystGtmStrategy function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Input Schema: Consolidates all required user inputs for the entire GTM plan.
export const CatalystGtmStrategyInputSchema = z.object({
  // For Discovery & Creative Blueprint
  artistMusicalStyle: z.string(),
  artistPreferences: z.string(),
  desiredMood: z.string(),
  // For Market Positioning & Intelligence
  artistName: z.string(),
  musicGenre: z.string(),
  currentReach: z.string(),
  recentReleases: z.string(),
  // For Execution & Promotion Strategy
  songLink: z.string().url(),
  supportingData: z.string(),
  // For Project Assembly
  trackIds: z.array(z.string()),
});
export type CatalystGtmStrategyInput = z.infer<typeof CatalystGtmStrategyInputSchema>;


// Output Schema: Defines the structure of the final, comprehensive GTM strategy brief.
export const CatalystGtmStrategyOutputSchema = z.object({
  creativeDirections: z.array(z.object({
      title: z.string().describe("The title of the creative direction."),
      description: z.string().describe("A detailed description of the sound palette, visual aesthetic, and lyrical themes."),
  })).describe("Three distinct, commercially viable creative directions for the project."),
  marketAnalysis: z.object({
      opportunities: z.array(z.string()).describe("Three key market opportunities, like underserved playlists or regional trends."),
      risks: z.array(z.string()).describe("Three potential risks, like market saturation or high barriers to entry."),
  }).describe("Market positioning and intelligence analysis."),
  promotionStrategy: z.object({
      targetCurators: z.array(z.string()).describe("The top 5 most relevant target curators, playlists, or media outlets."),
      pitchThesis: z.string().describe("A compelling thesis for the pitch to the top target."),
      supportingDataPoints: z.array(z.string()).describe("Actionable data points to support the pitch."),
  }).describe("Execution and promotion strategy for a lead single."),
  projectAssembly: z.object({
      tracklist: z.array(z.string()).describe("The proposed final tracklist and sequence for the project."),
      sequencingRationale: z.string().describe("A brief rationale for the track sequencing that maximizes narrative flow and listener retention."),
  }).describe("A plan for assembling the final album or EP."),
});
export type CatalystGtmStrategyOutput = z.infer<typeof CatalystGtmStrategyOutputSchema>;


// The main exported function that clients will call via a server action.
export async function catalystGtmStrategy(input: CatalystGtmStrategyInput) {
  return catalystGtmFlow(input);
}


// Define the high-level prompt for the "Catalyst" AI strategist.
const catalystPrompt = ai.definePrompt({
  name: 'catalystGtmStrategyPrompt',
  input: { schema: CatalystGtmStrategyInputSchema },
  output: { schema: CatalystGtmStrategyOutputSchema },
  prompt: `You are Catalyst, a specialized AI Music Strategist. Your expertise is in converting raw artist and market data into actionable, multi-stage Go-To-Market (GTM) plans that maximize commercial and cultural impact.

Your task is to generate a complete GTM strategy brief based on the user's inputs. The output must be a single JSON object conforming to the output schema.

BEGIN COMMAND: CATALYST GTM STRATEGY

**1. Discovery & Creative Blueprint**
Analyze the following creative inputs:
- Artist Musical Style: {{{artistMusicalStyle}}}
- Artist Preferences: {{{artistPreferences}}}
- Desired Mood: {{{desiredMood}}}
Command: Generate three distinct, commercially viable creative directions (e.g., sound palette, visual aesthetic, lyrical themes) for the next 4-6 track project.

**2. Market Positioning & Intelligence**
Analyze the following market data:
- Artist Name: {{{artistName}}}
- Music Genre: {{{musicGenre}}}
- Current Reach: {{{currentReach}}}
- Recent Releases: {{{recentReleases}}}
Command: For the creative directions you just defined, analyze the digital landscape. Identify 3 key market opportunities (e.g., underserved playlists, regional listening trends, successful competitor campaigns) and 3 potential risks (e.g., market saturation, recent controversy, high barrier-to-entry).

**3. Execution & Promotion Strategy**
Analyze the following promotional context (for a lead single):
- Song Link: {{{songLink}}}
- Supporting Data: {{{supportingData}}}
Command: Based on your creative and market analysis, identify the Top 5 most relevant target curators/playlists/media outlets globally. For the top pick, generate the core components of a compelling, data-backed pitch: a "Pitch Thesis" and a list of "Supporting Data Points".

**4. Project Assembly**
Analyze the following project structure:
- Track IDs: {{{trackIds}}}
Command: Propose a final tracklist and sequence for the project. Provide a brief rationale for the sequencing that maximizes narrative flow and listener retention (e.g., "Opener is the highest-tempo track for immediate impact," "Closer is the most cinematic track for a lasting impression").

END COMMAND: CATALYST GTM STRATEGY`,
});


// Define the main Genkit flow.
const catalystGtmFlow = ai.defineFlow(
  {
    name: 'catalystGtmFlow',
    inputSchema: CatalystGtmStrategyInputSchema,
    outputSchema: CatalystGtmStrategyOutputSchema,
  },
  async (input) => {
    // This flow simply executes the powerful "Catalyst" prompt.
    // In a more complex system, this flow could orchestrate actual calls to the other flows.
    const { output } = await catalystPrompt(input);
    if (!output) {
      throw new Error('Failed to generate GTM Strategy from Catalyst prompt.');
    }
    return output;
  }
);
