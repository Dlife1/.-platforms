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
    reportId: "debrief-12345",
    reportName: "Q3 Sync - Project Phoenix",
    timestamp: new Date().toISOString(),
    geolocation: "San Francisco, CA",
    summary: "Successful integration of AI-driven playlisting service. Next step is to monitor user engagement.",
    googleCloud: {
        status: "Operational",
        notes: "All services running within expected parameters."
    },
    firebase: {
        status: "Operational",
        notes: "Realtime database sync is stable."
    },
    aiStudio: {
        status: "Optimal",
        notes: "Model performance for 'al-prozess' is above target.",
        modelPerformance: [
            {
                model: "gemini-2.5-flash",
                successRate: "98.5%",
                keySuccess: "High accuracy in genre classification."
            }
        ]
    },
    nextSteps: [
        "Begin A/B testing on new recommendation UI.",
        "Scale up Firestore instance in Region B."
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
