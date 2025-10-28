'use server';
/**
 * @fileOverview Executes a payout transaction.
 * 
 * - executePayout - The main flow for handling payouts.
 * - ExecutePayoutInput - The input type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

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

const executePayoutFlow = ai.defineFlow(
    {
        name: 'executePayout',
        inputSchema: ExecutePayoutInputSchema,
        outputSchema: ExecutePayoutOutputSchema,
    },
    async ({ artistId, amount, recipient }) => {
        const db = getFirebaseAdminDb();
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
            
            // Log the transaction with more detail
            const transactionRef = db.collection('transactions').doc();
            const transactionId = transactionRef.id;

            transaction.set(transactionRef, {
                artistId,
                recipient,
                amount,
                currency: 'USD',
                type: 'payout',
                status: 'completed',
                transactionId: `txn_live_ap2_${Date.now()}`,
                platformFee: 0, // Payouts don't have a platform fee in this model
                netAmount: amount,
                timestamp: FieldValue.serverTimestamp(),
            });

            return { transactionId, newBalance };
        });
    }
);

export async function executePayout(input: ExecutePayoutInput): Promise<ExecutePayoutOutput> {
    return executePayoutFlow(input);
}
