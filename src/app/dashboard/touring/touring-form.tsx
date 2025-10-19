'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { identifyTouringHotspotsAction } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import { IdentifyTouringHotspotsOutput } from '@/ai/flows/identify-touring-hotspots';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Map, Pin } from 'lucide-react';

const formSchema = z.object({
  artistName: z.string().min(1, 'Artist name is required'),
  genre: z.string().min(1, 'Genre is required'),
  listenerDataFile: z.string().min(1, 'Listener data file is required'),
  socialEngagementData: z.string().min(1, 'Social engagement data is required'),
  targetAudience: z.string().min(1, 'Target audience is required'),
  venueSizePreference: z.string().min(1, 'Venue size preference is required'),
  shazamDataLink: z.string().url('A valid URL is required'),
});

export function TouringForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IdentifyTouringHotspotsOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      artistName: 'DJ Echo',
      genre: 'Deep House',
      listenerDataFile: 'gs://linkz-artist-data/dj-echo/monthly-listeners.csv',
      socialEngagementData: 'Highest engagement from users in Berlin, London, and Ibiza.',
      targetAudience: 'Ages 21-35, fans of electronic music festivals.',
      venueSizePreference: 'Small to medium clubs (200-800 capacity).',
      shazamDataLink: 'https://linkz.platform/djecho/shazam_data',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await identifyTouringHotspotsAction(values);
    if (response.success) {
      setResult(response.success);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: response.error });
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Touring Data</CardTitle>
          <CardDescription>Provide data sources to identify touring hotspots.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="artistName" render={({ field }) => (
                <FormItem><FormLabel>Artist Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="genre" render={({ field }) => (
                <FormItem><FormLabel>Genre</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="listenerDataFile" render={({ field }) => (
                <FormItem><FormLabel>Listener Data File Path</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="socialEngagementData" render={({ field }) => (
                <FormItem><FormLabel>Social Engagement Summary</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="targetAudience" render={({ field }) => (
                <FormItem><FormLabel>Target Audience</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="venueSizePreference" render={({ field }) => (
                <FormItem><FormLabel>Venue Size Preference</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
               <FormField control={form.control} name="shazamDataLink" render={({ field }) => (
                <FormItem><FormLabel>Shazam Data Link</FormLabel><FormControl><Input type="url" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Analyzing...' : 'Identify Hotspots'}
                <Map className="ml-2 h-4 w-4" />
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <div className="space-y-8">
        {loading && <ResultsSkeleton />}
        {result && (
          <Card className="animate-in fade-in-50 duration-500">
            <CardHeader>
              <CardTitle className="font-headline text-primary">Touring Hotspots Analysis</CardTitle>
              <CardDescription>Top 5 recommended cities for your next tour.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {result.topHotspots.map((hotspot, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-start">
                    <h4 className="font-semibold text-lg">{hotspot.city}, {hotspot.country}</h4>
                    <Badge variant={hotspot.tier === 'Primary' ? 'default' : hotspot.tier === 'Secondary' ? 'secondary' : 'outline'}>{hotspot.tier}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{hotspot.reasoning}</p>
                  <div className="mt-3">
                    <h5 className="text-xs font-semibold">Suggested Venues:</h5>
                    <div className="flex flex-wrap gap-2 mt-1">
                        {hotspot.suggestedVenues.map((venue, i) => <Badge key={i} variant="outline">{venue}</Badge>)}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
         {!loading && !result && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                <Map className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">Touring analysis results will appear here.</p>
            </div>
        )}
      </div>
    </div>
  );
}

function ResultsSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-1" />
            </CardHeader>
            <CardContent className="space-y-6">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg space-y-3">
                         <div className="flex justify-between items-start">
                            <Skeleton className="h-5 w-32" />
                            <Skeleton className="h-6 w-20" />
                        </div>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                        <div className="flex gap-2 mt-2">
                            <Skeleton className="h-5 w-16" />
                            <Skeleton className="h-5 w-20" />
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
