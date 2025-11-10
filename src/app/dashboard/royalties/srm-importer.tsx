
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Icons } from '@/components/icons';
import { Banknote, FileDown, Server } from 'lucide-react';
import { processSrmAction } from '@/app/actions';
import { useAuth } from '@/components/firebase-provider';
import type { ProcessSrmOutput } from '@/ai/flows/process-srm-flow';

const sftpSchema = z.object({
  dsp: z.string().min(1, 'Please select a DSP.'),
});

const mockSrmReports = {
    'amazon_music': `<?xml version="1.0" encoding="UTF-8"?>
<SRM Version="1.0">
    <Header><Sender>AmazonMusic</Sender><Recipient>LinkZ</Recipient></Header>
    <SalesTransaction>
        <Id>AMZN-202511</Id><Period><StartDate>2025-11-01</StartDate></Period>
        <Sales>
            <Record><ISRC>US-XYZ-25-00001</ISRC><Quantity>1000</Quantity><Amount Currency="USD">85.00</Amount></Record>
            <Record><ISRC>US-XYZ-25-00002</ISRC><Quantity>10</Quantity><Amount Currency="USD">12.50</Amount></Record>
        </Sales>
        <Summary><TotalValue Currency="USD">97.50</TotalValue></Summary>
    </SalesTransaction>
</SRM>`,
    'spotify': `<?xml version="1.0" encoding="UTF-8"?>
<SRM Version="1.0">
    <Header><Sender>Spotify</Sender><Recipient>LinkZ</Recipient></Header>
    <SalesTransaction>
        <Id>SPOT-202511</Id><Period><StartDate>2025-11-01</StartDate></Period>
        <Sales>
            <Record><ISRC>US-XYZ-25-00001</ISRC><Quantity>150000</Quantity><Amount Currency="USD">900.50</Amount></Record>
        </Sales>
        <Summary><TotalValue Currency="USD">900.50</TotalValue></Summary>
    </SalesTransaction>
</SRM>`,
};

export function SrmImporter() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProcessSrmOutput | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof sftpSchema>>({
    resolver: zodResolver(sftpSchema),
    defaultValues: { dsp: 'amazon_music' },
  });

  async function onSubmit(values: z.infer<typeof sftpSchema>) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to process reports.' });
        return;
    }
    
    const srmXml = mockSrmReports[values.dsp as keyof typeof mockSrmReports];
    if (!srmXml) {
        toast({ variant: 'destructive', title: 'No Report Found', description: `No mock SRM report available for ${values.dsp}.` });
        return;
    }

    setLoading(true);
    setResult(null);
    try {
        const response = await processSrmAction({ srmXml, artistId: user.uid });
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
                    <Server className="h-6 w-6 text-primary" />
                    SFTP Ingestion Service
                </CardTitle>
                <CardDescription>
                    Emulate fetching and processing a monthly SRM report from a DSP's SFTP server.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="dsp"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Select DSP Server</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a DSP to fetch reports from" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="amazon_music">sftp.amazon.reports.com</SelectItem>
                                            <SelectItem value="spotify">sftp.spotify.reports.com</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? <Icons.spinner className="animate-spin mr-2" /> : <FileDown className="mr-2" />}
                            {loading ? 'Ingesting...' : 'Fetch & Process Report'}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
         <div className="md:col-span-1">
            {result ? (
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
            ) : !result && !loading && (
                <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                    <Icons.logo className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">Ingestion results will appear here.</p>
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
