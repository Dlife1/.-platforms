'use server';

/**
 * @fileOverview This file defines a Genkit flow for providing tailored music suggestions and custom soundtracks from ARIA based on the artist's musical style and preferences.
 *
 * - getTailoredSuggestionsFromARIA - A function that initiates the process of getting music suggestions from ARIA.
 * - GetTailoredSuggestionsFromARIAInput - The input type for the getTailoredSuggestionsFromARIA function.
 * - GetTailoredSuggestionsFromARIAOutput - The return type for the getTailoredSuggestionsFromARIA function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GetTailoredSuggestionsFromARIASchema = z.object({
  artistMusicalStyle: z
    .string()
    .describe('The musical style of the artist, e.g., pop, rock, hip-hop.'),
  artistPreferences: z
    .string()
    .describe(
      'The artist preferences regarding music, including preferred instruments, tempo, and themes.'
    ),
  desiredMood: z
    .string()
    .describe(
      'The desired mood or atmosphere for the suggested music, e.g., energetic, relaxing, or melancholic.'
    ),
});

export type GetTailoredSuggestionsFromARIAInput = z.infer<
  typeof GetTailoredSuggestionsFromARIASchema
>;

const GetTailoredSuggestionsFromARIAOutputSchema = z.object({
  suggestedTracks: z
    .array(z.string())
    .describe('A list of music track suggestions based on the artist input.'),
  customSoundtrackDescription: z
    .string()
    .describe(
      'A description of a custom soundtrack tailored to the artist style and preferences.'
    ),
});

export type GetTailoredSuggestionsFromARIAOutput = z.infer<
  typeof GetTailoredSuggestionsFromARIAOutputSchema
>;

export async function getTailoredSuggestionsFromARIA(
  input: GetTailoredSuggestionsFromARIAInput
): Promise<GetTailoredSuggestionsFromARIAOutput> {
  return getTailoredSuggestionsFromARIAFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getTailoredSuggestionsFromARIAPrompt',
  input: {schema: GetTailoredSuggestionsFromARIASchema},
  output: {schema: GetTailoredSuggestionsFromARIAOutputSchema},
  prompt: `You are ARIA, an AI music companion. You will provide tailored music suggestions and custom soundtracks based on the artist's musical style and preferences.

  Artist Musical Style: {{{artistMusicalStyle}}}
  Artist Preferences: {{{artistPreferences}}}
  Desired Mood: {{{desiredMood}}}

  Based on this information, suggest music tracks and describe a custom soundtrack.
  Format your output as a JSON object conforming to the schema.`,
});

const getTailoredSuggestionsFromARIAFlow = ai.defineFlow(
  {
    name: 'getTailoredSuggestionsFromARIAFlow',
    inputSchema: GetTailoredSuggestionsFromARIASchema,
    outputSchema: GetTailoredSuggestionsFromARIAOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
