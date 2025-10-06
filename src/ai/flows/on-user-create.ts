'use server';
/**
 * @fileOverview Creates a new artist document in Firestore when a new user signs up.
 *
 * - onUserCreate - A function that handles the creation of a new artist.
 * - OnUserCreateInput - The input type for the onUserCreate function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import * as admin from 'firebase-admin';
import { Artist, ArtistSchema } from '@/lib/firebase-schema';
import seedData from '@/lib/placeholder-images.json';


if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`,
    });
}
const db = admin.firestore();

export const OnUserCreateInputSchema = z.object({
  uid: z.string(),
  displayName: z.string(),
  email: z.string().email(),
  profilePicture: z.string().url(),
});
export type OnUserCreateInput = z.infer<typeof OnUserCreateInputSchema>;

export const onUserCreate = ai.defineFlow(
  {
    name: 'onUserCreate',
    inputSchema: OnUserCreateInputSchema,
    outputSchema: z.void(),
  },
  async ({ uid, ...rest }) => {
    let artistData: Omit<Artist, 'uid'>;

    // Check if the user is the pioneer artist
    if (rest.email === 'zacd87@gmail.com') {
        const pioneerData = seedData.artists.find(a => a.id === "pO38Monp8hVrG4PkIXkKl7oB2l23")?.data;
        artistData = {
            ...rest,
            displayName: pioneerData?.displayName || rest.displayName,
            website: 'https://zacdwatts.com',
            monthlyListeners: pioneerData?.monthlyListeners || 0,
            totalStreams: pioneerData?.totalStreams || 0,
            totalMerchOrders: pioneerData?.totalMerchOrders || 0,
            availableBalanceUSD: pioneerData?.availableBalanceUSD || 0,
        };
    } else {
        // Default data for any other new user
        artistData = {
          ...rest,
          monthlyListeners: 0,
          totalStreams: 0,
          totalMerchOrders: 0,
          availableBalanceUSD: 0,
        };
    }

    // Validate data with Zod schema before setting
    const parsedData = ArtistSchema.parse(artistData);
    
    await db.collection('artists').doc(uid).set(parsedData);
  }
);
