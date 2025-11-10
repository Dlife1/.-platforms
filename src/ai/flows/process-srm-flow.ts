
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


const SrmRecordSchema = z.object({
    isrc: z.string(),
    report_date_month: z.string(),
    dsp_name: z.string(),
    territory_code: z.string(),
    transaction_type: z.string(),
    usage_count: z.number(),
    net_revenue_usd: z.number(),
});

const srmProcessingPrompt = ai.definePrompt({
    name: 'srmProcessingPrompt',
    input: { schema: z.object({ parsedJson: z.any() }) },
    output: { schema: z.object({ 
        totalRevenue: z.number(), 
        transactions: z.array(SrmRecordSchema) 
    }) },
    prompt: `You are an expert in parsing DDEX SRM (Sales and Usage Report Message) files.
    
    Given the following JSON representation of an SRM file, do the following:
    1.  Calculate the total net revenue from 'SalesTransaction.Summary.TotalValue'. If there are multiple 'SalesTransaction' entries, sum them all up.
    2.  Extract each individual sales record from all 'SalesTransaction.Sales.Record' arrays.
    3.  For each record, create a transaction object that includes the ISRC, DSP name (from the 'Sender' field), territory, transaction type, usage count, and net revenue.
        - 'isrc': from 'ISRC' field.
        - 'report_date_month': Use the 'StartDate' from the 'Period' object, but format it as YYYY-MM-01.
        - 'dsp_name': From 'Header.Sender'.
        - 'territory_code': From 'SalesTransaction.Period.TerritoryCode' if available, otherwise default to 'US'.
        - 'transaction_type': Hardcode to 'SubscriptionStream' for this task.
        - 'usage_count': From 'Quantity'.
        - 'net_revenue_usd': From 'Amount'.

    JSON Data:
    {{{jsonStringify parsedJson}}}
    
    Return the total revenue and the array of transaction records in the specified JSON format.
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
        parsedJson = xml2js.xml2js(srmXml, { compact: true, alwaysArray: true });
    } catch (e: any) {
        throw new Error(`Invalid XML format: ${e.message}`);
    }

    const { output } = await srmProcessingPrompt({ parsedJson });
    if (!output) {
        throw new Error('AI parsing of SRM data failed.');
    }

    const { totalRevenue, transactions } = output;
    const transactionCount = transactions.length;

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
            
            // Increment artist balance
            transaction.update(artistRef, {
                availableBalanceUSD: FieldValue.increment(totalRevenue)
            });

            // Create a batch to write all transaction documents
            const batch = db.batch();
            transactions.forEach(record => {
                const docRef = db.collection('transactions').doc();
                batch.set(docRef, {
                    ...record,
                    artistId,
                    type: 'royalty',
                    status: 'cleared',
                    timestamp: FieldValue.serverTimestamp(),
                });
            });
            await batch.commit();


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
