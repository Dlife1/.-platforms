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
import { Check, Copy } from 'lucide-react';


const formSchema = z.object({
  artistName: z.string().min(1, 'Artist name is required'),
  songTitle: z.string().min(1, 'Song title is required'),
  genre: z.string().min(1, 'Genre is required'),
  targetCurator: z.string().min(1, 'Target curator is required'),
  songLink: z.string().url('Please enter a valid URL'),
  artistBio: z.string().min(10, 'Bio must be at least 10 characters'),
  listenerMapData: z.string().optional(),
  playlistAddData: z.string().optional(),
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
      songTitle: 'Next RapGod listen close',
      genre: 'Lyrical Hip-Hop',
      targetCurator: 'RapCaviar playlist curator',
      songLink: 'https://open.spotify.com/track/12345xyz',
      artistBio: 'An emerging independent underground artist from Beaverton, Oregon known for authentic lyricism and intricate wordplay.',
      listenerMapData: "High engagement in London, UK, and Brooklyn, NY",
      playlistAddData: "Recently added to 'Underground Kings' and 'Lyrical Lemonade Fans' user playlists",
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

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard!",
    });
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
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
                    <FormControl><Textarea {...field} rows={3} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="listenerMapData" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Listener Map Data (Optional)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="playlistAddData" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Playlist Add Data (Optional)</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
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
      <div className="md:col-span-1 space-y-8">
        {loading && <ResultsSkeleton />}
        {result ? (
          <div className="space-y-8 animate-in fade-in-50 duration-500">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-primary">Match Analysis</CardTitle>
                    <CardDescription>AI-powered assessment of your song's fit for the target.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">Overall Fit Score</p>
                        <p className="text-4xl font-bold text-primary">{result.matchAnalysis.overallFitScore}</p>
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><strong>Genre & Subgenre:</strong> {result.matchAnalysis.components.genreAndSubgenreMatch}</p>
                        <p><strong>Tempo & Energy:</strong> {result.matchAnalysis.components.tempoAndEnergyMatch}</p>
                        <p><strong>Audience Overlap:</strong> {result.matchAnalysis.components.audienceOverlap}</p>
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-accent">Suggested Subject Lines</CardTitle>
                    <CardDescription>A/B test these for better open rates.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    {result.suggestedSubjectLines.map((line, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <p className="flex-1 text-sm p-2 bg-muted rounded-md font-mono">{line}</p>
                            <Button variant="ghost" size="icon" onClick={() => handleCopyToClipboard(line)}><Copy className="h-4 w-4" /></Button>
                        </div>
                    ))}
                </CardContent>
            </Card>
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="font-headline text-primary">Generated Pitch</CardTitle>
                <CardDescription>Your data-backed, AI-generated pitch. Ready to send.</CardDescription>
              </CardHeader>
              <CardContent>
                  <div className="space-y-4">
                    <Textarea
                      readOnly
                      value={result.pitchText}
                      className="h-80 text-base bg-muted/30"
                    />
                    <Button onClick={() => handleCopyToClipboard(result.pitchText)} className="w-full">
                      <Copy className="mr-2"/>
                      Copy Pitch Text
                    </Button>
                  </div>
              </CardContent>
            </Card>
          </div>
        ) : !loading && (
             <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                <Icons.pitch className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">Your generated pitch & analysis will appear here.</p>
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
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4 mt-1" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-col items-center space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-10 w-1/2" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                </CardHeader>
                <CardContent className="space-y-3">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/3" />
                </CardHeader>
                <CardContent className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                </CardContent>
            </Card>
        </div>
    )
}