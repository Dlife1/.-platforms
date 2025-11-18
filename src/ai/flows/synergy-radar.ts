
'use server';
/**
 * @fileOverview A scheduled flow that identifies potential collaborations between artists.
 * 
 * - synergyRadar - The main flow that runs on a schedule.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { TrackSchema, MissionSchema, ArtistSchema, SonicFingerprintSchema, Track } from '@/lib/firebase-schema';
import { Timestamp } from 'firebase-admin/firestore';

const SynergyMatchPromptInputSchema = z.object({
    track1: z.object({
        title: z.string(),
        artistName: z.string(),
        lyricalTheme: z.string(),
        sonicFingerprint: SonicFingerprintSchema,
    }),
    track2: z.object({
        title: z.string(),
        artistName: z.string(),
        lyricalTheme: z.string(),
        sonicFingerprint: SonicFingerprintSchema,
    }),
    synergyScore: z.number(),
});

const SynergyMatchPromptOutputSchema = z.object({
    missionTitle: z.string().describe('A compelling mission title for the collaboration.'),
    missionDescription: z.string().describe('A detailed, persuasive description for the collaboration mission, explaining the rationale based on the provided data.'),
});

const synergyMatchPrompt = ai.definePrompt({
    name: 'synergyMatchPrompt',
    input: { schema: SynergyMatchPromptInputSchema },
    output: { schema: SynergyMatchPromptOutputSchema },
    prompt: `You are an A&R expert at the LinkZ music platform. Your task is to create a compelling collaboration mission for two artists based on a high synergy score between their tracks.

    Track 1:
    - Title: {{track1.title}}
    - Artist: {{track1.artistName}}
    - Lyrical Theme: {{track1.lyricalTheme}}
    - Sonic Fingerprint: {{track1.sonicFingerprint}}

    Track 2:
    - Title: {{track2.title}}
    - Artist: {{track2.artistName}}
    - Lyrical Theme: {{track2.lyricalTheme}}
    - Sonic Fingerprint: {{track2.sonicFingerprint}}

    Synergy Score: {{synergyScore}}/100

    Generate a mission title and description that will excite the artists and clearly explain why this collaboration is a fantastic opportunity. Be specific about the sonic and lyrical compatibilities.
`,
});

function calculateSynergyScore(track1: Track, track2: Track): number {
    let score = 0;

    // Lyrical theme match (highest impact)
    if (track1.lyricalTheme === track2.lyricalTheme) {
        score += 40;
    }

    // Mood match
    if (track1.sonicFingerprint.mood === track2.sonicFingerprint.mood) {
        score += 20;
    }

    // Key compatibility (relative major/minor or same key)
    // This is a simplified model. A real one would be more complex.
    const keyDistance = Math.abs(track1.sonicFingerprint.bpm - track2.sonicFingerprint.bpm); // Using BPM as a proxy for key for simplicity
    if (keyDistance < 10) { // Keys are close
        score += 15;
    }

    // Energy level match
    if (Math.abs(track1.sonicFingerprint.energy - track2.sonicFingerprint.energy) < 0.2) {
        score += 15;
    }
    
    // Genre blend potential (using opportunity analysis)
    if (track1.metadata?.opportunityAnalysis?.collaborationSuggestion && track2.metadata?.opportunityAnalysis?.collaborationSuggestion) {
        score += 10;
    }

    return Math.min(score, 100);
}

const synergyRadarFlow = ai.defineFlow(
    {
        name: 'synergyRadar',
        inputSchema: z.void(),
        outputSchema: z.void(),
    },
    async () => {
        const db = getFirebaseAdminDb();
        const tracksSnapshot = await db.collection('tracks').get();
        if (tracksSnapshot.empty || tracksSnapshot.size < 2) {
            console.log('Not enough tracks to find a collaboration.');
            return;
        }
        const tracks = tracksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Track & { id: string }));

        let bestMatch: { track1: Track & { id: string }, track2: Track & { id: string }, score: number } | null = null;

        for (let i = 0; i < tracks.length; i++) {
            for (let j = i + 1; j < tracks.length; j++) {
                if (tracks[i].artistId === tracks[j].artistId) {
                    continue; // Skip tracks by the same artist
                }

                const score = calculateSynergyScore(tracks[i], tracks[j]);

                if (!bestMatch || score > bestMatch.score) {
                    bestMatch = { track1: tracks[i], track2: tracks[j], score };
                }
            }
        }

        if (!bestMatch || bestMatch.score < 50) { // Set a threshold for creating a mission
            console.log('No high-synergy match found in this run.');
            return;
        }

        const { track1, track2, score } = bestMatch;
        
        const artist1Doc = await db.collection('artists').doc(track1.artistId).get();
        const artist2Doc = await db.collection('artists').doc(track2.artistId).get();
        
        if (!artist1Doc.exists || !artist2Doc.exists) {
            console.log('One or both artists not found.');
            return;
        }

        const artist1 = ArtistSchema.parse(artist1Doc.data());
        const artist2 = ArtistSchema.parse(artist2Doc.data());

        const { output: missionContent } = await synergyMatchPrompt({ 
            track1: { title: track1.title, artistName: artist1.displayName, lyricalTheme: track1.lyricalTheme, sonicFingerprint: track1.sonicFingerprint },
            track2: { title: track2.title, artistName: artist2.displayName, lyricalTheme: track2.lyricalTheme, sonicFingerprint: track2.sonicFingerprint },
            synergyScore: score,
         });

        if (!missionContent) {
            console.log('Failed to generate mission content.');
            return;
        }

        const mission1 = MissionSchema.parse({
            artistId: track1.artistId,
            title: missionContent.missionTitle,
            description: missionContent.missionDescription,
            status: 'Active',
            timestamp: Timestamp.now(),
        });
        
        const mission2 = MissionSchema.parse({
            artistId: track2.artistId,
            title: missionContent.missionTitle,
            description: missionContent.missionDescription,
            status: 'Active',
            timestamp: Timestamp.now(),
        });

        await Promise.all([
            db.collection('missions').add(mission1),
            db.collection('missions').add(mission2)
        ]);

        console.log(`Created synergy mission between ${artist1.displayName} and ${artist2.displayName} with a score of ${score}.`);
    }
);

export async function synergyRadar(): Promise<void> {
    return synergyRadarFlow();
}
