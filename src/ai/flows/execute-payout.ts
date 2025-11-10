
'use server';
/**
 * @fileOverview Executes a payout transaction.
 * 
 * - executePayout - The main flow for handling payouts.
 * - ExecutePayoutInput - The input type for the flow.
 */

import { ai } from '@/ai/genkit';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { 
    ExecutePayoutInputSchema, 
    ExecutePayoutOutputSchema, 
    type ExecutePayoutInput, 
    type ExecutePayoutOutput 
} from '@/lib/firebase-schema';

export type { ExecutePayoutInput, ExecutePayoutOutput };


const executePayoutFlow = ai.defineFlow(
    {
        name: 'executePayout',
        inputSchema: ExecutePayoutInputSchema,
        outputSchema: ExecutePayoutOutputSchema,
    },
    async ({ artistId, amount, recipient, intentMandateId, cartMandateId }) => {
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
                context: {
                    intentMandateId,
                    cartMandateId,
                }
            });

            return { transactionId, newBalance };
        });
    }
);

export async function executePayout(input: ExecutePayoutInput): Promise<ExecutePayoutOutput> {
    return executePayoutFlow(input);
}
