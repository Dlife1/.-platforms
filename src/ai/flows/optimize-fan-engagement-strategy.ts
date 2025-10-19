'use server';
/**
 * @fileOverview Analyzes social media and streaming data to generate a tailored fan engagement strategy.
 *
 * - optimizeFanEngagementStrategy - A function that initiates the strategy generation.
 * - OptimizeFanEngagementStrategyInput - The input type for the function.
 * - OptimizeFanEngagementStrategyOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const OptimizeFanEngagementStrategyInputSchema = z.object({
  artistName: z.string(),
  primaryGenre: z.string(),
  socialMediaHandles: z.object({
    instagram: z.string().optional(),
    tiktok: z.string().optional(),
    twitter: z.string().optional(),
  }),
  streamingPlatformLinks: z.object({
    spotify: z.string().url().optional(),
    appleMusic: z.string().url().optional(),
  }),
  recentCampaigns: z.string().describe('A summary of recent social media campaigns or content pushes.'),
  engagementGoal: z.string().describe('The primary goal for the next engagement cycle (e.g., increase pre-saves, drive merch sales).'),
});
export type OptimizeFanEngagementStrategyInput = z.infer<typeof OptimizeFanEngagementStrategyInputSchema>;

export const OptimizeFanEngagementStrategyOutputSchema = z.object({
  strategyOverview: z.string().describe('A high-level overview of the recommended strategy.'),
  contentPillars: z.array(z.object({
    pillar: z.string().describe('e.g., "Behind the Music," "Fan Spotlight," "Interactive Q&A"'),
    description: z.string().describe('A brief on what this content pillar entails.'),
    platforms: z.array(z.string()).describe('e.g., ["Instagram", "TikTok"]'),
  })).describe('3-4 core content themes to focus on.'),
  creativePrompts: z.array(z.object({
    prompt: z.string().describe('A specific, actionable content idea.'),
    example: z.string().describe('A concrete example of a post or video.'),
  })).describe('A list of creative prompts to execute the strategy.'),
});
export type OptimizeFanEngagementStrategyOutput = z.infer<typeof OptimizeFanEngagementStrategyOutputSchema>;

export async function optimizeFanEngagementStrategy(input: OptimizeFanEngagementStrategyInput) {
  return optimizeFanEngagementStrategyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeFanEngagementStrategyPrompt',
  input: { schema: OptimizeFanEngagementStrategyInputSchema },
  output: { schema: OptimizeFanEngagementStrategyOutputSchema },
  prompt: `You are a master social media strategist and fan engagement expert for independent musicians. Based on the provided artist profile and goals, generate a tailored, actionable fan engagement strategy.

The strategy should include a brief overview, 3-4 core content pillars, and a list of specific, creative prompts for social media posts.

- Artist Name: {{{artistName}}}
- Genre: {{{primaryGenre}}}
- Social Media: Instagram: {{{socialMediaHandles.instagram}}}, TikTok: {{{socialMediaHandles.tiktok}}}
- Recent Campaigns: {{{recentCampaigns}}}
- Current Goal: {{{engagementGoal}}}

Focus on creating authentic interactions that will resonate with fans of the genre and help achieve the stated engagement goal.
`,
});

const optimizeFanEngagementStrategyFlow = ai.defineFlow(
  {
    name: 'optimizeFanEngagementStrategyFlow',
    inputSchema: OptimizeFanEngagementStrategyInputSchema,
    outputSchema: OptimizeFanEngagementStrategyOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
