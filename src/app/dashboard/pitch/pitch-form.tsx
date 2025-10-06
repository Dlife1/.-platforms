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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { generatePitch } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import type { AutomateDataBackedPitchesOutput } from '@/ai/flows/automate-data-backed-pitches';
import { useToast } from '@/hooks/use-toast';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';


const formSchema = z.object({
  artistName: z.string().min(1, 'Artist name is required'),
  songTitle: z.string().min(1, 'Song title is required'),
  genre: z.string().min(1, 'Genre is required'),
  targetCurator: z.string().min(1, 'Target curator is required'),
  songLink: z.string().url('Please enter a valid URL'),
  artistBio: z.string().min(10, 'Bio must be at least 10 characters'),
});

export function PitchForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AutomateDataBackedPitchesOutput | null>(null);
  const { toast } = useToast();
  
  const debriefsQuery = db ? query(collection(db, 'debrief_reports'), orderBy('debriefTimestamp', 'desc'), limit(1)) : null;
  const [debriefReports, loadingDebrief] = useCollection(debriefsQuery);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      artistName: '',
      songTitle: 'Starlight Echoes',
      genre: 'Indie Pop / Electronic',
      targetCurator: 'Spotify "Chill Tracks" playlist curator',
      songLink: 'https://open.spotify.com/track/12345xyz',
      artistBio: 'An emerging indie pop artist known for blending dreamy synths with heartfelt vocals, exploring themes of love and nostalgia in the digital age.',
    },
  });

  useEffect(() => {
    if (debriefReports && !debriefReports.empty) {
        const latestReport = debriefReports.docs[0].data();
        const pioneerArtist = latestReport.pioneerCohort?.find((p: any) => p.artistID === 'PA-01');
        if (pioneerArtist) {
            form.setValue('artistName', pioneerArtist.name);
        }
    }
  }, [debriefReports, form]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await generatePitch(values);
    if (response.success) {
      setResult(response.success);
    } else {
      console.error(response.error);
      toast({
        variant: "destructive",
        title: "Pitch Generation Failed",
        description: "An unexpected error occurred. Please try again.",
      });
    }
    setLoading(false);
  }

  const handleCopyToClipboard = () => {
    if (result?.pitchText) {
      navigator.clipboard.writeText(result.pitchText);
      toast({
        title: "Copied to clipboard!",
        description: "The pitch text has been copied successfully.",
      });
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="font-headline">Pitch Details</CardTitle>
          <CardDescription>Provide the necessary information to generate a compelling pitch.</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingDebrief ? (
             <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-10 w-full mt-4" />
             </div>
          ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="artistName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Artist Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="songTitle" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Song Title</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="genre" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Genre</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="targetCurator" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Curator/Influencer</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="songLink" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Song Link</FormLabel>
                    <FormControl><Input type="url" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="artistBio" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Artist Bio</FormLabel>
                    <FormControl><Textarea {...field} rows={4} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Generating...' : 'Generate Pitch'}
                <Icons.pitch className="ml-2 h-4 w-4" />
              </Button>
            </form>
          </Form>
          )}
        </CardContent>
      </Card>
      <div className="md:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="font-headline text-primary">Generated Pitch</CardTitle>
            <CardDescription>Your data-backed, AI-generated pitch is ready.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            )}
            {result && (
              <div className="space-y-4 animate-in fade-in-50 duration-500">
                <Textarea
                  readOnly
                  value={result.pitchText}
                  className="h-96 text-base"
                />
                <Button onClick={handleCopyToClipboard} className="w-full">
                  Copy to Clipboard
                </Button>
              </div>
            )}
            {!loading && !result && (
                <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-96">
                    <Icons.pitch className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">Your generated pitch will appear here.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
