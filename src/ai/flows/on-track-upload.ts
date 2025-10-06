
'use server';
/**
 * @fileOverview Processes a new track upload, simulates analysis, and creates documents in Firestore.
 *
 * - onTrackUpload - A function that handles new track uploads.
 * - OnTrackUploadInput - The input type for the onTrackUpload function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import * as admin from 'firebase-admin';
import { TrackSchema, MissionSchema, SonicFingerprintSchema } from '@/lib/firebase-schema';
import { Timestamp } from 'firebase-admin/firestore';

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`,
    });
}
const db = admin.firestore();

export const OnTrackUploadInputSchema = z.object({
  artistId: z.string(),
  title: z.string(),
  storagePath: z.string(),
  artworkPath: z.string(),
});
export type OnTrackUploadInput = z.infer<typeof OnTrackUploadInputSchema>;

export const OnTrackUploadOutputSchema = z.object({
    trackId: z.string(),
});
export type OnTrackUploadOutput = z.infer<typeof OnTrackUploadOutputSchema>;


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

export const onTrackUpload = ai.defineFlow(
  {
    name: 'onTrackUpload',
    inputSchema: OnTrackUploadInputSchema,
    outputSchema: OnTrackUploadOutputSchema,
  },
  async (input) => {
    // Verify artist exists
    const artistRef = db.collection('artists').doc(input.artistId);
    const artistDoc = await artistRef.get();
    if (!artistDoc.exists) {
        throw new Error(`Artist with ID ${input.artistId} not found.`);
    }

    const trackDocData = TrackSchema.parse({
        ...input,
        sonicFingerprint: simulateSonicAnalysis(),
        lyricalTheme: simulateLyricalAnalysis(),
    });
    
    const trackRef = await db.collection('tracks').add(trackDocData);

    const missionDoc = MissionSchema.parse({
        artistId: input.artistId,
        title: `New Track Ingested: ${input.title}`,
        description: `Your new track "${input.title}" has been successfully uploaded and analyzed.`,
        status: 'Success',
        timestamp: Timestamp.now(),
    });

    await db.collection('missions').add(missionDoc);
    
    return { trackId: trackRef.id };
  }
);
