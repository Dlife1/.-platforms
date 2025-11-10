
'use server';
/**
 * @fileOverview Processes a new track upload, simulates analysis, and creates documents in Firestore.
 *
 * - onTrackUpload - A function that handles new track uploads.
 * - OnTrackUploadInput - The input type for the onTrackUpload function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { TrackSchema, MissionSchema, SonicFingerprintSchema } from '@/lib/firebase-schema';
import { Timestamp } from 'firebase-admin/firestore';

export type OnTrackUploadInput = z.infer<typeof OnTrackUploadInputSchema>;
const OnTrackUploadInputSchema = z.object({
  artistId: z.string(),
  artistName: z.string(),
  title: z.string(),
  storagePath: z.string(),
  artworkPath: z.string(),
});

export type OnTrackUploadOutput = z.infer<typeof OnTrackUploadOutputSchema>;
const OnTrackUploadOutputSchema = z.object({
    trackId: z.string(),
});

const MetadataGenerationPromptInputSchema = z.object({
    title: z.string(),
    artistName: z.string(),
    sonicFingerprint: SonicFingerprintSchema,
    lyricalTheme: z.string(),
});

const MetadataGenerationPromptOutputSchema = z.object({
  coreAnalysis: z.object({
    content: z.string().describe("A summary of the track's lyrical content and emotional tone."),
    technical: z.string().describe("A brief technical summary, e.g., '44.1kHz, 16-bit Stereo WAV. Duration: 3:15.'"),
    structural: z.string().describe("The song's structure, e.g., 'Intro -> Verse 1 -> Chorus -> Outro.'"),
  }),
  semanticEnrichment: z.object({
    titles: z.array(z.string()).describe("Three alternative, SEO-friendly titles for the track."),
    tags: z.array(z.string()).describe("An array of relevant tags and keywords for discovery."),
  }),
  forwardThinkingLayers: z.object({
    accessibility: z.string().describe("A detailed accessibility summary for visually or hearing-impaired users."),
    ethicalProvenance: z.string().describe("An analysis of the content's creation, noting it's human-created and checking for bias."),
  }),
  jsonLd: z.any().describe("A schema.org MusicRecording JSON-LD object."),
  promoImageJsonLd: z.any().describe("A schema.org ImageObject JSON-LD for a hypothetical promo image, linked to the MusicRecording via the 'about' property."),
});


const metadataPrompt = ai.definePrompt({
    name: 'metadataGenerationPrompt',
    input: { schema: MetadataGenerationPromptInputSchema },
    output: { schema: MetadataGenerationPromptOutputSchema },
    prompt: `You are a world-class music metadata expert for a platform called LinkZ. Your task is to generate rich, structured, and forward-thinking metadata for a new music track.

    Analyze the provided track information to generate a comprehensive metadata package.

    Track Information:
    - Title: {{{title}}}
    - Artist: {{{artistName}}}
    - Lyrical Theme: {{{lyricalTheme}}}
    - Sonic Fingerprint: BPM: {{{sonicFingerprint.bpm}}}, Key: {{{sonicFingerprint.key}}}, Energy: {{{sonicFingerprint.energy}}}, Mood: {{{sonicFingerprint.mood}}}

    Your Output MUST be a JSON object that includes the following sections:

    1. coreAnalysis:
        - "content": A summary of the track's content and emotional tone.
        - "technical": A plausible technical summary (e.g., "44.1kHz, 16-bit Stereo WAV. Duration: 3:15.").
        - "structural": A plausible song structure (e.g., "Intro -> Verse 1 -> Chorus -> Outro").

    2. semanticEnrichment:
        - "titles": Provide three alternative, SEO-friendly titles.
        - "tags": Generate an array of relevant tags/keywords.

    3. forwardThinkingLayers:
        - "accessibility": Write a detailed accessibility summary for visually or hearing-impaired users.
        - "ethicalProvenance": State that it's human-created and analyze for potential representation bias based on the theme.

    4. jsonLd: Create a valid schema.org "MusicRecording" JSON-LD object as a JSON object, not a string. It must include fields like "@type", "name", "byArtist", "genre", "description", and "accessibilitySummary".
    
    5. promoImageJsonLd: Create a valid schema.org "ImageObject" JSON-LD object for a hypothetical promotional image for this song. This object MUST include an "about" property that links it back to the MusicRecording. Include fields like "name", "contentUrl", "description", and "keywords".
`,
});


function simulateSonicAnalysis(): z.infer<typeof SonicFingerprintSchema> {
    const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
    const moods = ['Upbeat', 'Melancholic', 'Energetic', 'Chill', 'Aggressive', 'Romantic'];
    return {
        bpm: Math.floor(Math.random() * (180 - 60 + 1)) + 60,
        key: keys[Math.floor(Math.random() * keys.length)],
        energy: parseFloat(Math.random().toFixed(2)),
        mood: moods[Math.floor(Math.random() * moods.length)],
    }
}

function simulateLyricalAnalysis(): string {
    const themes = ['Love & Loss', 'Social Commentary', 'Personal Growth', 'Partying', 'Nature & Travel'];
    return themes[Math.floor(Math.random() * themes.length)];
}

const onTrackUploadFlow = ai.defineFlow(
  {
    name: 'onTrackUpload',
    inputSchema: OnTrackUploadInputSchema,
    outputSchema: OnTrackUploadOutputSchema,
  },
  async (input) => {
    const db = getFirebaseAdminDb();
    const artistRef = db.collection('artists').doc(input.artistId);
    const artistDoc = await artistRef.get();
    if (!artistDoc.exists) {
        throw new Error(`Artist with ID ${input.artistId} not found.`);
    }
    const artistData = artistDoc.data();
    const artistName = artistData?.displayName || input.artistName;

    // Simulate analysis first to ensure all required fields for TrackSchema are present
    const sonicFingerprint = simulateSonicAnalysis();
    const lyricalTheme = simulateLyricalAnalysis();

    // Prepare the base track data object
    const trackDocData = {
        ...input,
        artistName: artistName,
        sonicFingerprint,
        lyricalTheme,
    };

    // Validate the base data before proceeding
    const parsedTrackData = TrackSchema.parse(trackDocData);

    // Now, generate the rich metadata using the AI prompt
    const { output: metadataOutput } = await metadataPrompt({
        title: input.title,
        artistName: artistName,
        sonicFingerprint,
        lyricalTheme,
    });
    
    if (!metadataOutput) {
        throw new Error('Failed to generate metadata for the track.');
    }

    // Structure the final metadata to be embedded in the track document
    const finalMetadata = {
        coreAnalysis: metadataOutput.coreAnalysis,
        semanticEnrichment: metadataOutput.semanticEnrichment,
        forwardThinkingLayers: metadataOutput.forwardThinkingLayers,
        jsonLd: JSON.stringify(metadataOutput.jsonLd, null, 2),
        associatedMedia: metadataOutput.promoImageJsonLd
            ? [JSON.stringify(metadataOutput.promoImageJsonLd, null, 2)]
            : [],
    };
    
    // Add the generated metadata to the validated track data
    const finalTrackPayload = {
        ...parsedTrackData,
        metadata: finalMetadata,
    };
    
    // Write the final, complete document to Firestore
    const trackRef = await db.collection('tracks').add(finalTrackPayload);

    // Create a success mission for the artist
    const missionDoc = MissionSchema.parse({
        artistId: input.artistId,
        title: `Metadata Generated for: ${input.title}`,
        description: `Your new track "${input.title}" has been successfully analyzed and enriched with high-quality metadata.`,
        status: 'Success',
        timestamp: Timestamp.now(),
    });

    await db.collection('missions').add(missionDoc);
    
    return { trackId: trackRef.id };
  }
);

export async function onTrackUpload(input: OnTrackUploadInput): Promise<OnTrackUploadOutput> {
    return onTrackUploadFlow(input);
}
