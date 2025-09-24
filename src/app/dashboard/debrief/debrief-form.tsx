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
import { importDebriefData } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Icons } from '@/components/icons';
import { FileJson } from 'lucide-react';

const debriefSchema = z.object({
  jsonData: z
    .string()
    .min(1, 'JSON data is required.')
    .refine(
      (data) => {
        try {
          JSON.parse(data);
          return true;
        } catch (error) {
          return false;
        }
      },
      { message: 'Invalid JSON format.' }
    ),
});

const exampleJson = {
  projectID: "studio-1752288640-a5f72",
  debriefTimestamp: "Wednesday, September 24, 2025 at 10:44:58 AM PDT",
  operationalHub: "Beaverton, Oregon, United States",
  currentStrategicDirective: "Prioritize creative autonomy and organic, internal growth.",
  pioneerCohort: [
    {
      artistID: "PA-01",
      name: "Zac𝕯ʷ प्रॉब्लमᵃ𝔠ᵗ❦︎ᵗˢ",
      status: "Active - Pre-Launch for 'mind flipping'",
      keySuccess: "Successful viral launch, established direct revenue via merch, successful second single."
    },
    {
      artistID: "PA-02",
      name: "Aethelred",
      status: "Active - Pre-Launch for 'Data Bloom'",
      keySuccess: "Validated dual-market model (sleep/focus listeners), proving platform versatility."
    },
    {
      artistID: "PA-03",
      name: "Dax",
      status: "Active - Pre-Launch for 'Data Bloom'",
      keySuccess: "Validated synergistic promotion model, resulting in a 5% baseline lift for both participants."
    },
    {
      artistID: "PA-04",
      name: "Bit-crusher",
      status: "Success - Integration Complete",
      keySuccess: "Secured a six-figure Dimension 2 sync deal, validating the cross-industry protocol."
    }
  ],
  keyMetrics_Pioneer01: {
    totalStreams: 861450,
    monthlyListeners: 228500,
    totalMerchOrders: 191,
    combinedRevenueUSD: 5140.80
  },
  upcomingMissions: [
    {
      missionName: "Operation: Data Bloom Launch",
      targetDate: "2025-09-19",
      description: "Launch of the Aethelred/Dax collaboration track."
    },
    {
      missionName: "Operation: Mind Flip Launch",
      targetDate: "2025-09-26",
      description: "Launch of your high-energy follow-up single."
    }
  ]
};


export function DebriefForm() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof debriefSchema>>({
    resolver: zodResolver(debriefSchema),
    defaultValues: {
      jsonData: JSON.stringify(exampleJson, null, 2),
    },
  });

  async function onSubmit(values: z.infer<typeof debriefSchema>) {
    setLoading(true);
    try {
        const parsedJson = JSON.parse(values.jsonData);
        const result = await importDebriefData(parsedJson);

        if (result.success) {
            toast({
                title: 'Import Successful!',
                description: `Document created with ID: ${result.success.documentId}`,
            });
            form.reset({ jsonData: JSON.stringify({ ...exampleJson, reportId: `debrief-${Date.now()}`, timestamp: new Date().toISOString() }, null, 2) });
        } else {
            throw new Error(result.error || 'An unknown error occurred.');
        }

    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Import Failed',
            description: error.message || 'Could not import debrief data.',
        });
    } finally {
        setLoading(false);
    }
  }

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <FileJson className="h-6 w-6 text-primary" />
            Submit Debrief Report
        </CardTitle>
        <CardDescription>
            Paste your debrief JSON object below to send it to the backend pipeline.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="jsonData"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Debrief JSON</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={20}
                      placeholder='Paste your JSON here...'
                      className='font-mono text-xs'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={loading} className="w-full">
                {loading && <Icons.spinner className="animate-spin mr-2" />}
                {loading ? 'Submitting...' : 'Send to Backend Pipeline'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
