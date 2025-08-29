'use server';
/**
 * @fileOverview Automates the creation and sending of data-backed pitches to playlist curators and influencers.
 *
 * - automateDataBackedPitches - A function that automates the data-backed pitch process.
 * - AutomateDataBackedPitchesInput - The input type for the automateDataBackedPitches function.
 * - AutomateDataBackedPitchesOutput - The return type for the automateDataBackedPitches function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomateDataBackedPitchesInputSchema = z.object({
  artistName: z.string().describe('The name of the artist.'),
  songTitle: z.string().describe('The title of the song.'),
  genre: z.string().describe('The genre of the song.'),
  targetCurator: z.string().describe('The name or type of playlist curator or influencer to target.'),
  songLink: z.string().url().describe('A link to the song on a streaming platform.'),
  artistBio: z.string().describe('A brief biography of the artist.'),
  listenerMapData: z.string().optional().describe('Data from the live map of listeners.'),
  playlistAddData: z.string().optional().describe('Data on recent playlist adds.'),
  shazamData: z.string().optional().describe('Shazam data for the song.'),
});
export type AutomateDataBackedPitchesInput = z.infer<typeof AutomateDataBackedPitchesInputSchema>;

const AutomateDataBackedPitchesOutputSchema = z.object({
  pitchText: z.string().describe('The generated pitch text for the curator or influencer.'),
});
export type AutomateDataBackedPitchesOutput = z.infer<typeof AutomateDataBackedPitchesOutputSchema>;

export async function automateDataBackedPitches(input: AutomateDataBackedPitchesInput): Promise<AutomateDataBackedPitchesOutput> {
  return automateDataBackedPitchesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automateDataBackedPitchesPrompt',
  input: {schema: AutomateDataBackedPitchesInputSchema},
  output: {schema: AutomateDataBackedPitchesOutputSchema},
  prompt: `You are an expert music promoter specializing in crafting data-backed pitches to playlist curators and influencers.

  Based on the information provided, create a compelling and personalized pitch to the specified curator or influencer to promote the artist's song.

  Artist Name: {{{artistName}}}
  Song Title: {{{songTitle}}}
  Genre: {{{genre}}}
  Target Curator/Influencer: {{{targetCurator}}}
  Song Link: {{{songLink}}}
  Artist Bio: {{{artistBio}}}

  Consider the following data to strengthen the pitch:

  Listener Map Data: {{{listenerMapData}}}
  Playlist Add Data: {{{playlistAddData}}}
  Shazam Data: {{{shazamData}}}

  Ensure the pitch is concise, persuasive, and highlights the song's potential value to the curator's playlist or audience. Emphasize that the artist retains 100% ownership of their rights.

  Pitch:`, 
});

const automateDataBackedPitchesFlow = ai.defineFlow(
  {
    name: 'automateDataBackedPitchesFlow',
    inputSchema: AutomateDataBackedPitchesInputSchema,
    outputSchema: AutomateDataBackedPitchesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
