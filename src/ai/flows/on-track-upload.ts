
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
import { onTrackUploadYouTubeRadar } from './on-track-upload-youtube-radar';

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
  opportunityAnalysis: z.object({
    collaborationSuggestion: z.string().describe("Suggest a type of artist (e.g., 'a female pop vocalist', 'a trap producer') that would be a good collaborator for this track."),
    targetAudience: z.string().describe("Describe the ideal target audience for this track."),
    strategicPlaylisting: z.array(z.string()).describe("Suggest three strategic playlist concepts (e.g., 'Late Night Coding Sessions', 'Indie Summer Road Trip')."),
  }),
  jsonLd: z.any().describe("A schema.org MusicRecording JSON-LD object."),
  promoImageJsonLd: z.any().describe("A schema.org ImageObject JSON-LD for a hypothetical promo image, linked to the MusicRecording via the 'about' property."),
});


const metadataPrompt = ai.definePrompt({
    name: 'metadataGenerationPrompt',
    input: { schema: MetadataGenerationPromptInputSchema },
    output: { schema: MetadataGenerationPromptOutputSchema },
    prompt: `You are a world-class music metadata expert and A&R strategist for a platform called LinkZ. Your task is to generate rich, structured, and forward-thinking metadata for a new music track to power the Synergistic Radar.

    Analyze the provided track information to generate a comprehensive metadata package.

    Track Information:
    - Title: {{{title}}}
    - Artist: {{{artistName}}}
    - Lyrical Theme: {{{lyricalTheme}}}
    - Sonic Fingerprint: BPM: {{{sonicFingerprint.bpm}}}, Key: {{{sonicFingerprint.key}}}, Energy: {{{sonicFingerprint.energy}}}, Mood: {{{sonicFingerprint.mood}}}

    Your Output MUST be a JSON object that includes the following sections:

    1. coreAnalysis: Basic track information.
    2. semanticEnrichment: SEO and discovery optimization.
    3. forwardThinkingLayers: Accessibility and ethical considerations.
    
    4. opportunityAnalysis: This is crucial for the Synergistic Radar. Based on the fused sonic and lyrical data, provide:
        - "collaborationSuggestion": Suggest a type of artist (e.g., 'a female pop vocalist', 'a trap producer') that would be a good collaborator.
        - "targetAudience": Describe the ideal target audience for this track.
        - "strategicPlaylisting": Suggest three strategic playlist concepts (e.g., 'Late Night Coding Sessions', 'Indie Summer Road Trip').

    5. jsonLd: A valid schema.org "MusicRecording" JSON-LD object.
    6. promoImageJsonLd: A valid schema.org "ImageObject" JSON-LD object for a promotional image.
`,
});

const sonicAnalysisPrompt = ai.definePrompt({
    name: 'sonicAnalysisPrompt',
    input: { schema: z.object({ title: z.string(), artistName: z.string() }) },
    output: { schema: SonicFingerprintSchema },
    prompt: `Analyze the provided track title and artist name to infer its sonic fingerprint.
    
    - Title: {{{title}}}
    - Artist: {{{artistName}}}

    Based on this, estimate the BPM, musical key, energy level (0.0 to 1.0), and primary mood.
    Return a valid JSON object. For example: { "bpm": 120, "key": "C#m", "energy": 0.75, "mood": "Energetic" }
    `,
});

const lyricalAnalysisPrompt = ai.definePrompt({
    name: 'lyricalAnalysisPrompt',
    input: { schema: z.object({ title: z.string(), artistName: z.string() }) },
    output: { schema: z.string() },
    prompt: `Analyze the provided track title and artist name to infer its primary lyrical theme.
    
    - Title: {{{title}}}
    - Artist: {{{artistName}}}

    Return a single, concise string representing the most likely lyrical theme (e.g., "Love & Loss", "Social Commentary", "Celebration").
    `,
});

/**
 * Analyzes the audio file to extract sonic features.
 * This is the first step in the Acoustic Data Pipeline.
 * 
 * @param storagePath The path to the audio file in Google Cloud Storage.
 * @returns A promise that resolves to a sonic fingerprint.
 */
async function analyzeAudioFile(title: string, artistName: string, storagePath: string): Promise<z.infer<typeof SonicFingerprintSchema>> {
    console.log(`Starting sonic analysis for track at: ${storagePath}`);
    // SOW - Phase 1: In this updated version, we use an AI prompt to infer the sonic fingerprint.
    // The `storagePath` is kept for future implementation where we can analyze the actual audio file.
    const { output } = await sonicAnalysisPrompt({ title, artistName });
    if (!output) {
        throw new Error("Failed to generate sonic fingerprint from AI.");
    }
    console.log('Completed AI-driven sonic analysis:', output);
    return output;
}

/**
 * Analyzes the track's title and artist to determine its lyrical theme.
 * This is the first step in the Linguistic Data Pipeline.
 * 
 * @param title The title of the track.
 * @param artistName The name of the artist.
 * @returns A promise that resolves to a lyrical theme.
 */
async function analyzeLyricalContent(title: string, artistName: string): Promise<string> {
    console.log(`Starting lyrical analysis for track: ${title} by ${artistName}`);
    // SOW - Phase 1: Using an AI prompt to determine the lyrical theme.
    const { output } = await lyricalAnalysisPrompt({ title, artistName });
    if (!output) {
        throw new Error("Failed to generate lyrical theme from AI.");
    }
    console.log('Completed AI-driven lyrical analysis:', output);
    return output;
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

    // Phase 1: Data Ingestion Layer
    const sonicFingerprint = await analyzeAudioFile(input.title, artistName, input.storagePath);
    const lyricalTheme = await analyzeLyricalContent(input.title, artistName);

    // Prepare the base track data object
    const trackDocData = {
        ...input,
        artistName: artistName,
        sonicFingerprint,
        lyricalTheme,
    };

    // Validate the base data before proceeding
    const parsedTrackData = TrackSchema.parse(trackDocData);

    // Phase 2: Hybrid Fusion Core - Generate rich metadata and opportunity analysis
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
        opportunityAnalysis: metadataOutput.opportunityAnalysis, // Added for Synergistic Radar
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
    const trackId = trackRef.id;

    // Phase 3: Intent Mandate (Mission) Generation & SOW Phase 4: Event-Driven Architecture
    const missions = [];
    const synergyMission = MissionSchema.parse({
        artistId: input.artistId,
        title: "Synergy Spark: New Collaboration Potential",
        description: `Our analysis of your new track '${input.title}' suggests a high potential for a collaboration with ${metadataOutput.opportunityAnalysis.collaborationSuggestion}. We recommend you start exploring artists in this space.`,
        status: 'Active',
        timestamp: Timestamp.now(),
    });
    missions.push(db.collection('missions').add(synergyMission));

    const playlistMission = MissionSchema.parse({
        artistId: input.artistId,
        title: "Audience Growth: Strategic Playlisting",
        description: `Based on the sonic and lyrical content of '${input.title}', we recommend targeting the following playlists: ${metadataOutput.opportunityAnalysis.strategicPlaylisting.join(', ')}`,
        status: 'Active',
        timestamp: Timestamp.now(),
    });
    missions.push(db.collection('missions').add(playlistMission));

    await Promise.all(missions);
    
    // Trigger the YouTube Radar flow asynchronously (event-driven architecture simulation)
    // In a production system, this would be a Pub/Sub event.
    onTrackUploadYouTubeRadar({ artistId: input.artistId, trackId: trackId, track: finalTrackPayload });

    return { trackId: trackId };
  }
);

export async function onTrackUpload(input: OnTrackUploadInput): Promise<OnTrackUploadOutput> {
    return onTrackUploadFlow(input);
}
