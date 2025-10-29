
'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { catalystGtmStrategyAction } from '@/app/actions';
import { type CatalystGtmStrategyOutput } from '@/ai/flows/catalyst-gtm-flow';
import { Badge } from '@/components/ui/badge';


const formSchema = z.object({
  // Discovery
  artistMusicalStyle: z.string().min(1, 'Musical style is required'),
  artistPreferences: z.string().min(1, 'Artist preferences are required'),
  desiredMood: z.string().min(1, 'Desired mood is required'),
  // Market Positioning
  artistName: z.string().min(1, 'Artist name is required'),
  musicGenre: z.string().min(1, 'Music genre is required'),
  currentReach: z.string().min(1, 'Current reach is required'),
  recentReleases: z.string().min(1, 'Recent releases are required'),
  // Execution
  songLink: z.string().url('A valid song link is required'),
  supportingData: z.string().min(1, 'Supporting data is required'),
  // Assembly
  trackIds: z.array(z.object({ value: z.string().min(1, 'Track ID cannot be empty') })).min(1, 'At least one track ID is required'),
});

export default function CatalystGtmPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CatalystGtmStrategyOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      artistMusicalStyle: 'Neo-soul with lo-fi hip-hop elements and 80s synth-pop melodic structures',
      artistPreferences: 'Avoid overtly political themes. Prefer a dreamy, cinematic feel. Inspired by Sade and early Tame Impala.',
      desiredMood: 'Nostalgic, Chill, but with a subtle undertone of melancholy and introspection.',
      artistName: 'Anya_Beats',
      musicGenre: 'Ambient Hip-Hop / Downtempo',
      currentReach: '25K monthly Spotify listeners, primary base in Berlin & London, 70% male 18-24.',
      recentReleases: "EP 'Echoes in the Rain' (2024), Single 'Midnight Drive' (2025 - 500K streams in 3 months).",
      songLink: 'https://open.spotify.com/track/12345xyz',
      supportingData: 'Previous track had high engagement with listeners of Bon Iver and James Blake. Shazam data shows spikes in coffee shops and co-working spaces.',
      trackIds: [{ value: 'Midnight Drive' }, { value: 'Berlin Haze' }, { value: 'Rainy Saturday' }, { value: 'Last Train Home' }],
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'trackIds',
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const input = {
      ...values,
      trackIds: values.trackIds.map(t => t.value),
    };
    const response = await catalystGtmStrategyAction(input);
    if (response.success) {
      setResult(response.success);
      toast({ title: 'GTM Strategy Generated', description: 'Catalyst has assembled your go-to-market brief.' });
    } else {
      toast({ variant: 'destructive', title: 'Strategy Generation Failed', description: response.error });
    }
    setLoading(false);
  }
  
  const ResultDisplay = ({ result }: { result: CatalystGtmStrategyOutput }) => (
    <Card className="animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="font-headline text-3xl text-primary">Catalyst GTM Strategy Brief</CardTitle>
        <CardDescription>Your complete, data-driven go-to-market plan is ready for execution.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-3', 'item-4']} className="w-full space-y-4">
          
          <AccordionItem value="item-1" className="border-b-0">
            <Card className="bg-card/50">
              <AccordionTrigger className="p-6 font-headline text-xl">1. Discovery & Creative Blueprint</AccordionTrigger>
              <AccordionContent className="p-6 pt-0 space-y-4">
                {result.creativeDirections.map((direction, i) => (
                    <div key={i}>
                        <h4 className="font-semibold text-accent">{direction.title}</h4>
                        <p className="text-sm text-muted-foreground">{direction.description}</p>
                    </div>
                ))}
              </AccordionContent>
            </Card>
          </AccordionItem>
          
          <AccordionItem value="item-2" className="border-b-0">
             <Card className="bg-card/50">
              <AccordionTrigger className="p-6 font-headline text-xl">2. Market Positioning & Intelligence</AccordionTrigger>
              <AccordionContent className="p-6 pt-0 grid md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold text-primary mb-2">Market Opportunities</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        {result.marketAnalysis.opportunities.map((opp, i) => <li key={i}>{opp}</li>)}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold text-destructive mb-2">Potential Risks</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        {result.marketAnalysis.risks.map((risk, i) => <li key={i}>{risk}</li>)}
                    </ul>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          <AccordionItem value="item-3" className="border-b-0">
             <Card className="bg-card/50">
                <AccordionTrigger className="p-6 font-headline text-xl">3. Execution & Promotion Strategy</AccordionTrigger>
                <AccordionContent className="p-6 pt-0 space-y-4">
                    <h4 className="font-semibold">Top 5 Target Curators</h4>
                    <div className="flex flex-wrap gap-2">
                        {result.promotionStrategy.targetCurators.map((curator, i) => <Badge key={i} variant="secondary">{curator}</Badge>)}
                    </div>
                    <Separator />
                    <h4 className="font-semibold text-primary">Pitch Thesis for {result.promotionStrategy.targetCurators[0]}</h4>
                    <p className="text-sm italic border-l-2 border-primary pl-4">{result.promotionStrategy.pitchThesis}</p>
                    <h4 className="font-semibold">Supporting Data Points</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        {result.promotionStrategy.supportingDataPoints.map((point, i) => <li key={i}>{point}</li>)}
                    </ul>
                </AccordionContent>
             </Card>
          </AccordionItem>

          <AccordionItem value="item-4" className="border-b-0">
             <Card className="bg-card/50">
                <AccordionTrigger className="p-6 font-headline text-xl">4. Project Assembly</AccordionTrigger>
                <AccordionContent className="p-6 pt-0 space-y-4">
                    <h4 className="font-semibold">Proposed Tracklist & Sequence</h4>
                    <ol className="list-decimal list-inside space-y-1 text-sm">
                        {result.projectAssembly.tracklist.map((track, i) => <li key={i}>{track}</li>)}
                    </ol>
                    <Separator />
                    <h4 className="font-semibold">Sequencing Rationale</h4>
                    <p className="text-sm italic border-l-2 border-primary pl-4">{result.projectAssembly.sequencingRationale}</p>
                </AccordionContent>
             </Card>
          </AccordionItem>

        </Accordion>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8">
        <div>
            <h2 className="text-2xl font-headline font-bold tracking-tight">Catalyst GTM Strategy</h2>
            <p className="text-muted-foreground">
                Generate a complete, data-driven Go-To-Market strategy brief for your new release.
            </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="font-headline text-lg">1. Discovery & Creative</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField control={form.control} name="artistMusicalStyle" render={({ field }) => (
                                    <FormItem><FormLabel>Musical Style</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={form.control} name="artistPreferences" render={({ field }) => (
                                    <FormItem><FormLabel>Preferences & Inspirations</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={form.control} name="desiredMood" render={({ field }) => (
                                    <FormItem><FormLabel>Desired Mood</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle className="font-headline text-lg">2. Market Positioning</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField control={form.control} name="artistName" render={({ field }) => (
                                    <FormItem><FormLabel>Artist Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={form.control} name="musicGenre" render={({ field }) => (
                                    <FormItem><FormLabel>Genre</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                 <FormField control={form.control} name="currentReach" render={({ field }) => (
                                    <FormItem><FormLabel>Current Reach</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                 <FormField control={form.control} name="recentReleases" render={({ field }) => (
                                    <FormItem><FormLabel>Recent Releases</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>
                                )}/>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle className="font-headline text-lg">3. Execution & Promotion</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField control={form.control} name="songLink" render={({ field }) => (
                                    <FormItem><FormLabel>Song Link (for pitching)</FormLabel><FormControl><Input type="url" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                 <FormField control={form.control} name="supportingData" render={({ field }) => (
                                    <FormItem><FormLabel>Supporting Data (for context)</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>
                                )}/>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="font-headline text-lg">4. Project Assembly</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    {fields.map((field, index) => (
                                        <FormField key={field.id} control={form.control} name={`trackIds.${index}.value`} render={({ field }) => (
                                            <FormItem>
                                                <div className="flex items-center gap-2">
                                                    <FormControl><Input {...field} placeholder={`Track ${index + 1} Title`} /></FormControl>
                                                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                                        <Icons.close className="h-4 w-4"/>
                                                    </Button>
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                    ))}
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={() => append({ value: '' })}>Add Track</Button>
                            </CardContent>
                        </Card>

                        <Button type="submit" size="lg" disabled={loading} className="w-full">
                            {loading ? <Icons.spinner className="animate-spin" /> : <Icons.wand />}
                            <span className="ml-2">{loading ? 'Generating GTM Strategy...' : 'Run Catalyst Strategy Command'}</span>
                        </Button>
                    </form>
                </Form>
            </div>
            <div className="lg:col-span-2">
                {loading && <Skeleton className="h-[1200px] w-full" />}
                {result && <ResultDisplay result={result} />}
                 {!loading && !result && (
                    <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full sticky top-24">
                        <Icons.wand className="h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">Your GTM Strategy Brief</h3>
                        <p className="mt-2 text-sm text-muted-foreground">The AI-generated Go-To-Market plan will appear here after you run the Catalyst command.</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}
