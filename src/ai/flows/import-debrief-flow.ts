'use server';

/**
 * @fileOverview A Genkit flow with an HTTPS trigger to import debrief JSON data into Firestore.
 *
 * - importDebrief - A function that takes a JSON object and writes it to a Firestore collection.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import * as admin from 'firebase-admin';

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

const DebriefSchema = z.object({
  projectID: z.string(),
  debriefTimestamp: z.string(),
  operationalHub: z.string(),
  currentStrategicDirective: z.string(),
  pioneerCohort: z.array(PioneerCohortSchema),
  keyMetrics_Pioneer01: KeyMetricsSchema,
  upcomingMissions: z.array(UpcomingMissionsSchema),
});

export const importDebriefFlow = ai.defineFlow(
  {
    name: 'importDebriefFlow',
    inputSchema: DebriefSchema,
    outputSchema: z.object({
      documentId: z.string(),
      status: z.string(),
    }),
  },
  async (debrief) => {
    // Initialize Firebase Admin SDK if not already initialized
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        databaseURL: `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseio.com`,
      });
    }

    const firestore = admin.firestore();

    try {
      const docRef = await firestore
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
