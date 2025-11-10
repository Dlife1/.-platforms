
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Icons } from '@/components/icons';
import { Banknote } from 'lucide-react';
import { processSrmAction } from '@/app/actions';
import { useAuth } from '@/components/firebase-provider';
import type { ProcessSrmOutput } from '@/ai/flows/process-srm-flow';

const srmSchema = z.object({
  srmXml: z
    .string()
    .min(1, 'SRM XML data is required.')
    .refine(
      (data) => data.trim().startsWith('<'),
      { message: 'Input must be valid XML.' }
    ),
});

const exampleSrm = `<?xml version="1.0" encoding="UTF-8"?>
<SRM Version="1.0">
    <Header>
        <Sender>DSP001</Sender>
        <Recipient>LinkZPlatform</Recipient>
        <SentDateTime>2025-11-30T10:00:00Z</SentDateTime>
    </Header>
    <SalesTransaction>
        <Id>TXN12345</Id>
        <Period>
            <StartDate>2025-11-01</StartDate>
            <EndDate>2025-11-30</EndDate>
        </Period>
        <Sales>
            <Record>
                <ISRC>US-LNK-25-00001</ISRC>
                <Quantity>150000</Quantity>
                <Amount Currency="USD">900.50</Amount>
            </Record>
            <Record>
                <ISRC>US-LNK-25-00002</ISRC>
                <Quantity>50000</Quantity>
                <Amount Currency="USD">300.10</Amount>
            </Record>
        </Sales>
        <Summary>
            <TotalValue Currency="USD">1200.60</TotalValue>
        </Summary>
    </SalesTransaction>
</SRM>
`;


export function SrmImporter() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProcessSrmOutput | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof srmSchema>>({
    resolver: zodResolver(srmSchema),
    defaultValues: {
      srmXml: exampleSrm,
    },
  });

  async function onSubmit(values: z.infer<typeof srmSchema>) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to process reports.' });
        return;
    }

    setLoading(true);
    setResult(null);
    try {
        const response = await processSrmAction({ srmXml: values.srmXml, artistId: user.uid });
        if (response.success) {
            toast({
                title: 'SRM Processed Successfully!',
                description: `Added $${response.success.totalRevenue.toFixed(2)} to your balance.`,
            });
            setResult(response.success);
        } else {
            throw new Error(response.error || 'An unknown error occurred.');
        }

    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Processing Failed',
            description: error.message || 'Could not process SRM data.',
        });
    } finally {
        setLoading(false);
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
        <Card className="md:col-span-1">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                    <Banknote className="h-6 w-6 text-primary" />
                    Ingest Sales Report (SRM)
                </CardTitle>
                <CardDescription>
                    Paste your SRM XML from a DSP to calculate and deposit royalties.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                    control={form.control}
                    name="srmXml"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>SRM XML Data</FormLabel>
                        <FormControl>
                            <Textarea
                            {...field}
                            rows={15}
                            placeholder='Paste your SRM XML here...'
                            className='font-mono text-xs'
                            />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <Button type="submit" disabled={loading} className="w-full">
                        {loading && <Icons.spinner className="animate-spin mr-2" />}
                        {loading ? 'Processing...' : 'Process Royalties'}
                    </Button>
                </form>
                </Form>
            </CardContent>
        </Card>
         <div className="md:col-span-1">
            {result && (
                <Card className="animate-in fade-in-50">
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl text-primary">Processing Complete</CardTitle>
                        <CardDescription>The sales report has been processed and funds deposited.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between items-center bg-muted p-4 rounded-lg">
                            <span className="text-muted-foreground">Total Revenue Processed</span>
                            <span className="text-xl font-bold text-primary">${result.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                         <div className="flex justify-between items-center bg-muted p-4 rounded-lg">
                            <span className="text-muted-foreground">Transactions Logged</span>
                            <span className="text-xl font-bold">{result.transactionCount}</span>
                        </div>
                         <div className="flex justify-between items-center bg-muted p-4 rounded-lg">
                            <span className="text-muted-foreground">New Available Balance</span>
                            <span className="text-xl font-bold text-green-400">${result.newBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </CardContent>
                </Card>
            )}
            {!result && !loading && (
                <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                    <Icons.logo className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">Processing results will appear here.</p>
                </div>
            )}
            {loading && (
                 <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                    <Icons.spinner className="h-12 w-12 text-primary animate-spin" />
                    <p className="mt-4 text-muted-foreground">AI is parsing the report and running calculations...</p>
                </div>
            )}
         </div>
    </div>
  );
}
