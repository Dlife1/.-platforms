'use server';
/**
 * @fileOverview Executes a payout transaction.
 * 
 * - executePayout - The main flow for handling payouts.
 * - ExecutePayoutInput - The input type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import * as admin from 'firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.applicationDefault(),
    });
}
const db = admin.firestore();

export const ExecutePayoutInputSchema = z.object({
    artistId: z.string(),
    recipient: z.string(),
    amount: z.number().positive(),
    intentMandateId: z.string(),
    cartMandateId: z.string(),
});
export type ExecutePayoutInput = z.infer<typeof ExecutePayoutInputSchema>;

export const ExecutePayoutOutputSchema = z.object({
    transactionId: z.string(),
    newBalance: z.number(),
});
export type ExecutePayoutOutput = z.infer<typeof ExecutePayoutOutputSchema>;

export const executePayout = ai.defineFlow(
    {
        name: 'executePayout',
        inputSchema: ExecutePayoutInputSchema,
        outputSchema: ExecutePayoutOutputSchema,
    },
    async ({ artistId, amount }) => {
        const artistRef = db.collection('artists').doc(artistId);

        return db.runTransaction(async (transaction) => {
            const artistDoc = await transaction.get(artistRef);
            if (!artistDoc.exists) {
                throw new Error('Artist not found.');
            }
            const artistData = artistDoc.data();
            if (!artistData || artistData.availableBalanceUSD < amount) {
                throw new Error('Insufficient funds.');
            }

            const newBalance = artistData.availableBalanceUSD - amount;

            transaction.update(artistRef, {
                availableBalanceUSD: newBalance
            });
            
            // Log the transaction
            const transactionId = `txn_live_ap2_${Date.now()}`;
            await db.collection('transactions').add({
                artistId,
                amount,
                type: 'payout',
                status: 'completed',
                transactionId,
                timestamp: FieldValue.serverTimestamp(),
            });

            return { transactionId, newBalance };
        });
    }
);
