'use server';

/**
 * @fileOverview A Genkit flow with an HTTPS trigger to import debrief JSON data into Firestore.
 *
 * - importDebriefFlow - A function that takes a JSON object and writes it to a Firestore collection.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';

// Define the Zod schema for the new debrief object
const PioneerCohortSchema = z.object({
  artistID: z.string(),
  name: z.string(),
  status: z.string(),
  keySuccess: z.string(),
});

const KeyMetricsSchema = z.object({
  totalStreams: z.number(),
  monthlyListeners: z.number(),
  totalMerchOrders: z.number(),
  combinedRevenueUSD: z.number(),
});

const UpcomingMissionsSchema = z.object({
  missionName: z.string(),
  targetDate: z.string(),
  description: z.string(),
});

export const DebriefSchema = z.object({
  projectID: z.string(),
  debriefTimestamp: z.string(),
  operationalHub: z.string(),
  currentStrategicDirective: z.string(),
  pioneerCohort: z.array(PioneerCohortSchema),
  keyMetrics_Pioneer01: KeyMetricsSchema,
  upcomingMissions: z.array(UpcomingMissionsSchema),
});
export type DebriefData = z.infer<typeof DebriefSchema>;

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
