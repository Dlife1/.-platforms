'use server';

/**
 * @fileOverview A Genkit flow with an HTTPS trigger to import debrief JSON data into Firestore.
 *
 * - importDebriefFlow - A function that takes a JSON object and writes it to a Firestore collection.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { DebriefSchema, type DebriefData } from '@/lib/firebase-schema';

const importDebriefFlow = ai.defineFlow(
  {
    name: 'importDebriefFlow',
    inputSchema: DebriefSchema,
    outputSchema: z.object({
      documentId: z.string(),
      status: z.string(),
    }),
  },
  async (debrief) => {
    try {
      const db = getFirebaseAdminDb();
      const docRef = await db
        .collection('debrief_reports')
        .add(debrief);
      console.log('Document written with ID: ', docRef.id);
      return {
        documentId: docRef.id,
        status: 'Success',
      };
    } catch (error) {
      console.error('Error adding document: ', error);
      throw new Error('Failed to import debrief to Firestore.');
    }
  }
);


export async function importDebrief(input: DebriefData) {
    return importDebriefFlow(input);
}
