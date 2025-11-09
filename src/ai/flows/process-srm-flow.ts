
'use server';
/**
 * @fileOverview Processes a DDEX Sales and Usage Report (SRM) to update an artist's balance.
 *
 * - processSrm - The main flow that handles SRM ingestion and processing.
 * - ProcessSrmInput - The input type for the processSrm function.
 * - ProcessSrmOutput - The return type for the processSrm function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirebaseAdminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import * as xml2js from 'xml-js';

const ProcessSrmInputSchema = z.object({
  srmXml: z.string().describe('The XML content of the Sales and Usage Report (SRM).'),
  artistId: z.string().describe('The ID of the artist to whom the revenue belongs.'),
});
export type ProcessSrmInput = z.infer<typeof ProcessSrmInputSchema>;

const ProcessSrmOutputSchema = z.object({
  totalRevenue: z.number().describe('The total revenue processed from the SRM.'),
  transactionCount: z.number().describe('The number of transactions processed.'),
  newBalance: z.number().describe("The artist's new available balance."),
});
export type ProcessSrmOutput = z.infer<typeof ProcessSrmOutputSchema>;


const srmProcessingPrompt = ai.definePrompt({
    name: 'srmProcessingPrompt',
    input: { schema: z.object({ parsedJson: z.any() }) },
    output: { schema: z.object({ totalRevenue: z.number(), transactionCount: z.number() }) },
    prompt: `You are an expert in parsing DDEX SRM (Sales and Usage Report Message) files.
    
    Given the following JSON representation of an SRM file, calculate the total net revenue and the number of sales/usage records.
    The revenue is found in 'SalesTransaction.Summary.TotalValue'. Note that there can be multiple 'SalesTransaction' entries. Sum them all up.

    JSON Data:
    {{{jsonStringify parsedJson}}}
    
    Return ONLY the total revenue and transaction count in the specified JSON format.
    `,
});

const processSrmFlow = ai.defineFlow(
  {
    name: 'processSrmFlow',
    inputSchema: ProcessSrmInputSchema,
    outputSchema: ProcessSrmOutputSchema,
  },
  async ({ srmXml, artistId }) => {
    
    let parsedJson: any;
    try {
        parsedJson = xml2js.xml2js(srmXml, { compact: true });
    } catch (e: any) {
        throw new Error(`Invalid XML format: ${e.message}`);
    }

    const { output } = await srmProcessingPrompt({ parsedJson });
    if (!output) {
        throw new Error('AI parsing of SRM data failed.');
    }

    const { totalRevenue, transactionCount } = output;

    if (totalRevenue <= 0) {
        throw new Error('No revenue found in the provided SRM report.');
    }

    const db = getFirebaseAdminDb();
    const artistRef = db.collection('artists').doc(artistId);

    let newBalance = 0;
    try {
        await db.runTransaction(async (transaction) => {
            const artistDoc = await transaction.get(artistRef);
            if (!artistDoc.exists) {
                throw new Error('Artist not found.');
            }
            
            transaction.update(artistRef, {
                availableBalanceUSD: FieldValue.increment(totalRevenue)
            });

            const currentBalance = artistDoc.data()?.availableBalanceUSD || 0;
            newBalance = currentBalance + totalRevenue;
        });

    } catch (e: any) {
        throw new Error(`Failed to update artist balance in Firestore: ${e.message}`);
    }

    return {
      totalRevenue,
      transactionCount,
      newBalance,
    };
  }
);


export async function processSrm(input: ProcessSrmInput): Promise<ProcessSrmOutput> {
  return processSrmFlow(input);
}
