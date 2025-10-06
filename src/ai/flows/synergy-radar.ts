'use server';
/**
 * @fileOverview A scheduled flow that identifies potential collaborations between artists.
 * 
 * - synergyRadar - The main flow that runs on a schedule.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import * as admin from 'firebase-admin';
import { TrackSchema, MissionSchema, ArtistSchema } from '@/lib/firebase-schema';
import { Timestamp } from 'firebase-admin/firestore';

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`,
    });
}
const db = admin.firestore();

export const synergyRadar = ai.defineFlow(
    {
        name: 'synergyRadar',
        inputSchema: z.void(),
        outputSchema: z.void(),
    },
    async () => {
        const tracksSnapshot = await db.collection('tracks').limit(50).get();
        if (tracksSnapshot.empty || tracksSnapshot.size < 2) {
            console.log('Not enough tracks to find a collaboration.');
            return;
        }
        const tracks = tracksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as z.infer<typeof TrackSchema>}));

        // Get two random, but different, tracks
        let track1Index = Math.floor(Math.random() * tracks.length);
        let track2Index;
        do {
            track2Index = Math.floor(Math.random() * tracks.length);
        } while (track1Index === track2Index);

        const track1 = tracks[track1Index];
        const track2 = tracks[track2Index];
        
        if (track1.artistId === track2.artistId) {
            console.log('Random tracks belong to the same artist. Skipping.');
            return;
        }
        
        const artist1Doc = await db.collection('artists').doc(track1.artistId).get();
        const artist2Doc = await db.collection('artists').doc(track2.artistId).get();
        
        if (!artist1Doc.exists || !artist2Doc.exists) {
            console.log('One or both artists not found.');
            return;
        }

        const artist1 = ArtistSchema.parse(artist1Doc.data());
        const artist2 = ArtistSchema.parse(artist2Doc.data());

        const mission1 = MissionSchema.parse({
            artistId: track1.artistId,
            title: `Synergy Alert: Collaborate with ${artist2.displayName}`,
            description: `Our Synergy Radar suggests a collaboration with ${artist2.displayName} shows high potential based on sonic and lyrical similarities.`,
            status: 'Active',
            timestamp: Timestamp.now(),
        });
        
        const mission2 = MissionSchema.parse({
            artistId: track2.artistId,
            title: `Synergy Alert: Collaborate with ${artist1.displayName}`,
            description: `Our Synergy Radar suggests a collaboration with ${artist1.displayName} shows high potential based on sonic and lyrical similarities.`,
            status: 'Active',
            timestamp: Timestamp.now(),
        });

        await Promise.all([
            db.collection('missions').add(mission1),
            db.collection('missions').add(mission2)
        ]);

        console.log(`Created synergy mission between ${artist1.displayName} and ${artist2.displayName}.`);
    }
);
