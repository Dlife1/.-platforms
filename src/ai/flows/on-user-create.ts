
'use server';
/**
 * @fileOverview Creates a new artist document in Firestore when a new user signs up.
 *
 * - onUserCreate - A function that handles the creation of a new artist.
 * - OnUserCreateInput - The input type for the onUserCreate function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { ArtistSchema } from '@/lib/firebase-schema';
import seedData from '@/lib/placeholder-images.json';

export type OnUserCreateInput = z.infer<typeof OnUserCreateInputSchema>;
const OnUserCreateInputSchema = z.object({
  uid: z.string(),
  displayName: z.string(),
  email: z.string().email(),
  profilePicture: z.string().url(),
});

const onUserCreateFlow = ai.defineFlow(
  {
    name: 'onUserCreate',
    inputSchema: OnUserCreateInputSchema,
    outputSchema: z.void(),
  },
  async ({ uid, ...rest }) => {
    const db = getFirebaseAdminDb();
    const docRef = db.collection('artists').doc(uid);
    const doc = await docRef.get();

    // Do not overwrite existing artist data
    if (doc.exists) {
        console.log(`Artist document for ${uid} already exists. Skipping creation.`);
        return;
    }
    
    let artistData;
    const pioneerData = seedData.artists.find(a => a.id === "pO38Monp8hVrG4PkIXkKl7oB2l23");

    // Check if the user is the pioneer artist
    if (rest.email === pioneerData?.data.email) {
        artistData = {
            ...rest,
            profilePicture: rest.profilePicture || `https://avatar.vercel.sh/${uid}.png`, // GUARANTEE a profile picture
            displayName: pioneerData?.data.displayName || rest.displayName,
            website: 'https://zacdwatts.com',
            monthlyListeners: pioneerData?.data.monthlyListeners || 0,
            totalStreams: pioneerData?.data.totalStreams || 0,
            totalMerchOrders: pioneerData?.data.totalMerchOrders || 0,
            availableBalanceUSD: pioneerData?.data.availableBalanceUSD || 0,
            // SOW Phase 1: Commercial Data Pipeline integration
            spotifyArtistId: pioneerData?.id, 
        };
    } else {
        // Default data for any other new user
        artistData = {
          ...rest,
          profilePicture: rest.profilePicture || `https://avatar.vercel.sh/${uid}.png`,
          monthlyListeners: 0,
          totalStreams: 0,
          totalMerchOrders: 0,
          availableBalanceUSD: 0,
        };
    }

    // Validate data with Zod schema before setting
    const parsedData = ArtistSchema.parse(artistData);
    
    await docRef.set(parsedData);
  }
);

export async function onUserCreate(input: OnUserCreateInput): Promise<void> {
    return onUserCreateFlow(input);
}
