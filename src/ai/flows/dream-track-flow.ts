'use server';
/**
 * @fileOverview A Genkit flow to generate a short promotional video using the Veo model.
 *
 * - dreamTrack - The main function that generates the video.
 * - DreamTrackInput - The input type for the dreamTrack function.
 * - DreamTrackOutput - The return type for the dreamTrack function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateRequest, MediaPart } from 'genkit';

const DreamTrackInputSchema = z.object({
  prompt: z.string().describe("The text prompt to guide video generation."),
  imageDataUri: z.string().optional().describe("A reference image for the video as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type DreamTrackInput = z.infer<typeof DreamTrackInputSchema>;

const DreamTrackOutputSchema = z.object({
  videoUrl: z.string().url().describe("The data URI of the generated video."),
});
export type DreamTrackOutput = z.infer<typeof DreamTrackOutputSchema>;

export async function dreamTrack(input: DreamTrackInput): Promise<DreamTrackOutput> {
    return dreamTrackFlow(input);
}

const dreamTrackFlow = ai.defineFlow(
    {
        name: 'dreamTrackFlow',
        inputSchema: DreamTrackInputSchema,
        outputSchema: DreamTrackOutputSchema,
    },
    async (input) => {
        let generatePrompt: string | Array<{text: string} | {media: {url: string}}>;
        
        if (input.imageDataUri) {
            generatePrompt = [
            { text: input.prompt },
            { media: { url: input.imageDataUri } }
            ];
        } else {
            generatePrompt = input.prompt;
        }
        
        let { operation } = await ai.generate({
            model: 'googleai/veo-3.0-generate-preview',
            prompt: generatePrompt,
        });

        if (!operation) {
            throw new Error('Expected the model to return an operation');
        }

        // Wait until the operation completes.
        while (!operation.done) {
            await new Promise((resolve) => setTimeout(resolve, 5000));
            operation = await ai.checkOperation(operation);
        }

        if (operation.error) {
            throw new Error('failed to generate video: ' + operation.error.message);
        }

        const videoPart = operation.output?.message?.content.find((p) => !!p.media) as MediaPart | undefined;
        if (!videoPart?.media?.url) {
            throw new Error('Failed to find the generated video in the operation output');
        }
        
        // Note: The URL returned by Veo is temporary. For production, this should be downloaded 
        // and stored permanently (e.g., in Cloud Storage), and a permanent URL returned to the client.
        // For this demo, we will try to fetch and return as a data URI if possible.
        const fetch = (await import('node-fetch')).default;
        const videoDownloadResponse = await fetch(
            `${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`
        );
            if (!videoDownloadResponse.ok || !videoDownloadResponse.body) {
                throw new Error(`Failed to download video file from temporary URL. Status: ${videoDownloadResponse.status}`);
            }
            const videoBuffer = await videoDownloadResponse.arrayBuffer();
            const contentType = videoPart.media.contentType || 'video/mp4';

        return {
            videoUrl: `data:${contentType};base64,${Buffer.from(videoBuffer).toString('base64')}`,
        };
    }
);
