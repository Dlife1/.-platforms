'use server';

/**
 * @fileOverview A Genkit flow with an HTTPS trigger to import debrief JSON data into Firestore.
 *
 * - importDebrief - A function that takes a JSON object and writes it to a Firestore collection.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import * as admin from 'firebase-admin';

// Define the Zod schema for the entire debrief object
const ModelPerformanceSchema = z.object({
  model: z.string(),
  successRate: z.string(),
  keySuccess: z.string(),
});

const AiStudioSchema = z.object({
  status: z.string(),
  notes: z.string(),
  modelPerformance: z.array(ModelPerformanceSchema),
});

const GoogleCloudSchema = z.object({
  status: z.string(),
  notes: z.string(),
});

const FirebaseSchema = z.object({
  status: z.string(),
  notes: z.string(),
});

const DebriefSchema = z.object({
  reportId: z.string(),
  reportName: z.string(),
  timestamp: z.string(),
  geolocation: z.string(),
  summary: z.string(),
  googleCloud: GoogleCloudSchema,
  firebase: FirebaseSchema,
  aiStudio: AiStudioSchema,
  nextSteps: z.array(z.string()),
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
