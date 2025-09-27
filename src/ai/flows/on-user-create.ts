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
import { ArtistSchema } from '@/lib/firebase-schema';

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.applicationDefault(),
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
    const artistData: Artist = {
      ...rest,
      monthlyListeners: 0,
      totalStreams: 0,
      totalMerchOrders: 0,
      availableBalanceUSD: 0,
    };

    // Validate data with Zod schema before setting
    const parsedData = ArtistSchema.parse(artistData);
    
    await db.collection('artists').doc(uid).set(parsedData);
  }
);
