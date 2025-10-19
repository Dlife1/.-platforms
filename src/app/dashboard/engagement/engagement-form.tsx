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
import { optimizeFanEngagementAction } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import { OptimizeFanEngagementStrategyOutput } from '@/ai/flows/optimize-fan-engagement-strategy';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Heart, Lightbulb } from 'lucide-react';

const formSchema = z.object({
  artistName: z.string().min(1, 'Artist name is required'),
  primaryGenre: z.string().min(1, 'Genre is required'),
  socialMediaHandles: z.object({
    instagram: z.string().optional(),
    tiktok: z.string().optional(),
    twitter: z.string().optional(),
  }),
  streamingPlatformLinks: z.object({
    spotify: z.string().url({ message: 'Invalid Spotify URL' }).optional().or(z.literal('')),
    appleMusic: z.string().url({ message: 'Invalid Apple Music URL' }).optional().or(z.literal('')),
  }),
  recentCampaigns: z.string().min(1, 'Recent campaigns are required'),
  engagementGoal: z.string().min(1, 'Engagement goal is required'),
});

export function EngagementForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OptimizeFanEngagementStrategyOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      artistName: 'Crimson Tide',
      primaryGenre: 'Indie Rock',
      socialMediaHandles: {
        instagram: 'crimson.tide.music',
        tiktok: '@crimsontideofficial',
        twitter: 'crimson_tide',
      },
      streamingPlatformLinks: {
        spotify: 'https://open.spotify.com/artist/1234abcd',
        appleMusic: 'https://music.apple.com/us/artist/crimson-tide/5678',
      },
      recentCampaigns: "Released 'Ocean's Breath' EP last month, ran a 10-day Instagram story campaign with behind-the-scenes content.",
      engagementGoal: "Increase listener engagement and drive pre-saves for upcoming single 'Harbor Lights'.",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await optimizeFanEngagementAction(values);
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
          <CardTitle className="font-headline">Engagement Details</CardTitle>
          <CardDescription>Provide details about your current online presence and goals.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="artistName" render={({ field }) => (
                <FormItem><FormLabel>Artist Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="primaryGenre" render={({ field }) => (
                <FormItem><FormLabel>Primary Genre</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
               <FormField control={form.control} name="socialMediaHandles.instagram" render={({ field }) => (
                <FormItem><FormLabel>Instagram</FormLabel><FormControl><Input placeholder="username" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
               <FormField control={form.control} name="socialMediaHandles.tiktok" render={({ field }) => (
                <FormItem><FormLabel>TikTok</FormLabel><FormControl><Input placeholder="@username" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="recentCampaigns" render={({ field }) => (
                <FormItem><FormLabel>Recent Campaigns</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="engagementGoal" render={({ field }) => (
                <FormItem><FormLabel>Engagement Goal</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Optimizing...' : 'Optimize Strategy'}
                <Heart className="ml-2 h-4 w-4" />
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
              <CardTitle className="font-headline text-primary">Engagement Strategy</CardTitle>
              <CardDescription>{result.strategyOverview}</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" defaultValue={['pillars', 'prompts']} className="w-full">
                <AccordionItem value="pillars">
                  <AccordionTrigger className="text-lg font-semibold">Content Pillars</AccordionTrigger>
                  <AccordionContent className="pt-2">
                    <div className="space-y-4">
                      {result.contentPillars.map((pillar, index) => (
                        <div key={index}>
                          <h4 className="font-semibold">{pillar.pillar}</h4>
                          <p className="text-sm text-muted-foreground">{pillar.description}</p>
                          <p className="text-xs font-medium text-accent">{pillar.platforms.join(', ')}</p>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="prompts">
                  <AccordionTrigger className="text-lg font-semibold">Creative Prompts</AccordionTrigger>
                  <AccordionContent className="pt-2">
                     <div className="space-y-4">
                      {result.creativePrompts.map((prompt, index) => (
                        <div key={index} className="flex items-start gap-3">
                           <Lightbulb className="h-4 w-4 mt-1 text-yellow-400" />
                           <div>
                            <h4 className="font-semibold">{prompt.prompt}</h4>
                            <p className="text-sm text-muted-foreground italic">e.g., "{prompt.example}"</p>
                           </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        )}
        {!loading && !result && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                <Heart className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">Your engagement strategy will appear here.</p>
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
                <Skeleton className="h-4 w-full mt-2" />
                <Skeleton className="h-4 w-5/6" />
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                </div>
            </CardContent>
        </Card>
    )
}
