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

export const AutomateDataBackedPitchesInputSchema = z.object({
  artistName: z.string().describe('The name of the artist.'),
  songTitle: z.string().describe('The title of the song.'),
  genre: z.string().describe('The genre of the song.'),
  targetCurator: z.string().describe('The name or type of playlist curator or influencer to target.'),
  songLink: z.string().url().describe('A link to the song on a streaming platform.'),
  artistBio: z.string().describe('A brief biography of the artist.'),
  listenerMapData: z.string().optional().describe('Data from the live map of listeners, e.g., "High engagement in London, UK, and Brooklyn, NY".'),
  playlistAddData: z.string().optional().describe('Data on recent playlist adds, e.g., "Recently added to \'Underground Kings\' and \'Lyrical Lemonade Fans\' playlists".'),
  shazamData: z.string().optional().describe('Shazam data for the song.'),
});
export type AutomateDataBackedPitchesInput = z.infer<typeof AutomateDataBackedPitchesInputSchema>;

const AutomateDataBackedPitchesOutputSchema = z.object({
  matchAnalysis: z.object({
    overallFitScore: z.string().describe("An overall fit score out of 100. e.g., 75/100."),
    components: z.object({
      genreAndSubgenreMatch: z.string().describe("A score and brief justification for genre match. e.g., 9/10 (Strong match for 'Lyrical Hip-Hop')."),
      tempoAndEnergyMatch: z.string().describe("A score and brief justification for tempo/energy. e.g., 7/10 (Slightly more aggressive than playlist average, but fits as an energy spike)."),
      audienceOverlap: z.string().describe("A score and brief justification for audience overlap based on provided data. e.g., 6/10 (Moderate overlap with the playlist's core demographic based on listener data)."),
    })
  }).describe("A transparent analysis of how well the song matches the target curator's likely preferences."),
  suggestedSubjectLines: z.array(z.string()).describe("Three distinct, A/B testable email subject line options for the pitch."),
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
  prompt: `You are an expert music promoter and A&R strategist specializing in crafting data-backed pitches to playlist curators and influencers. Your goal is to create a compelling, personalized, and professional pitch.

  **Instructions:**
  1.  **Analyze the Input:** Review all the provided information about the artist, song, and target curator.
  2.  **Incorporate Data:** If 'listenerMapData' or 'playlistAddData' are provided, you MUST weave this data into the pitch narrative to provide social proof and demonstrate organic traction. For example: "The track is already gaining organic traction, with high engagement in hip-hop hubs like Brooklyn and London..."
  3.  **Create Match Analysis:** Generate a transparent "matchAnalysis" object. Calculate an "overallFitScore" and provide a brief, insightful justification for each component (genre, tempo, audience).
  4.  **Suggest Subject Lines:** Generate three distinct, A/B testable 'suggestedSubjectLines'.
  5.  **Write the Pitch:** Craft a concise and persuasive 'pitchText'. It should follow a professional structure: introduction, a hook about the song, a "why you?" section that connects the song to the curator's playlist/brand, and a clear call to action. Emphasize that the artist retains 100% ownership of their rights.

  **Artist & Song Information:**
  - Artist Name: {{{artistName}}}
  - Song Title: {{{songTitle}}}
  - Genre: {{{genre}}}
  - Song Link: {{{songLink}}}
  - Artist Bio: {{{artistBio}}}

  **Target:**
  - Curator/Influencer: {{{targetCurator}}}

  **Supporting Data (Use if available):**
  - Listener Map Data: {{{listenerMapData}}}
  - Playlist Add Data: {{{playlistAddData}}}
  - Shazam Data: {{{shazamData}}}
  
  Now, generate the structured JSON output based on these instructions.`, 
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
