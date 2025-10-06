'use client';

import { useState, useEffect } from 'react';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getOpportunityAnalysis } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import type { AnalyzeDigitalLandscapeOutput } from '@/ai/flows/analyze-digital-landscape';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';

const formSchema = z.object({
  artistName: z.string().min(1, 'Artist name is required'),
  musicGenre: z.string().min(1, 'Music genre is required'),
  currentReach: z.string().min(1, 'Current reach is required'),
  recentReleases: z.string().min(1, 'Recent releases are required'),
});

export function OpportunityForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeDigitalLandscapeOutput | null>(null);

  const debriefsQuery = db ? query(collection(db, 'debrief_reports'), orderBy('debriefTimestamp', 'desc'), limit(1)) : null;
  const [debriefReports, loadingDebrief] = useCollection(debriefsQuery);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      artistName: '',
      musicGenre: '',
      currentReach: '',
      recentReleases: '',
    },
  });

  useEffect(() => {
    if (debriefReports && !debriefReports.empty) {
      const latestReport = debriefReports.docs[0].data();
      const pioneerArtist = latestReport.pioneerCohort?.find((p: any) => p.artistID === 'PA-01');
      if (pioneerArtist && latestReport.keyMetrics_Pioneer01) {
        form.reset({
            artistName: pioneerArtist.name,
            musicGenre: 'Indie Pop / Electronic',
            currentReach: `${latestReport.keyMetrics_Pioneer01.monthlyListeners.toLocaleString()} monthly listeners`,
            recentReleases: 'EP "mind flipping" released 2 months ago',
        });
      }
    }
  }, [debriefReports, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await getOpportunityAnalysis(values);
    if (response.success) {
      setResult(response.success);
    } else {
      // Handle error, maybe show a toast
      console.error(response.error);
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="font-headline">Artist Details</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingDebrief ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full mt-4" />
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="artistName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Artist Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Alex Chroma" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="musicGenre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Music Genre</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Indie Pop" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currentReach"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Reach</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 15k monthly listeners" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="recentReleases"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recent Releases</FormLabel>
                      <FormControl>
                        <Input placeholder='e.g., EP "Neon Dreams"' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? 'Analyzing...' : 'Analyze Landscape'}
                  <Icons.opportunities className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
      <div className="md:col-span-2 space-y-8">
        {loading && <ResultsSkeleton />}
        {result && (
          <div className="space-y-8 animate-in fade-in-50 duration-500">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-primary">Playlist Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-2 pl-5">
                  {result.playlistOpportunities.map((opp, i) => <li key={i}>{opp}</li>)}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-accent">Untapped Audiences</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-2 pl-5">
                  {result.untappedAudiences.map((aud, i) => <li key={i}>{aud}</li>)}
                </ul>
              </CardContent>
            </Card>
             <Card>
              <CardHeader>
                <CardTitle className="font-headline">Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{result.recommendations}</p>
              </CardContent>
            </Card>
          </div>
        )}
         {!loading && !result && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                <Icons.opportunities className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">Analysis results will appear here.</p>
            </div>
        )}
      </div>
    </div>
  );
}

function ResultsSkeleton() {
    return (
        <div className="space-y-8">
            <Card>
                <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                <CardContent className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-3/4" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader><Skeleton className="h-6 w-1/3" /></CardHeader>
                <CardContent className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </CardContent>
            </Card>
             <Card>
                <CardHeader><Skeleton className="h-6 w-2/5" /></CardHeader>
                <CardContent className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                </CardContent>
            </Card>
        </div>
    )
}
