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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getAriaSuggestions } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import type { GetTailoredSuggestionsFromARIAOutput } from '@/ai/flows/get-tailored-suggestions-from-aria';

const formSchema = z.object({
  artistMusicalStyle: z.string().min(1, 'Musical style is required'),
  artistPreferences: z.string().min(1, 'Preferences are required'),
  desiredMood: z.string().min(1, 'Desired mood is required'),
});

export function AriaForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GetTailoredSuggestionsFromARIAOutput | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      artistMusicalStyle: 'Indie Pop / Electronic',
      artistPreferences: 'Analog synths, reverb-heavy vocals, driving basslines, 80s drum machines',
      desiredMood: 'Nostalgic, hopeful, and slightly melancholic for a late-night drive',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await getAriaSuggestions(values);
    if (response.success) {
      setResult(response.success);
    } else {
      console.error(response.error);
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="font-headline">Your Vibe</CardTitle>
          <CardDescription>Tell ARIA what you're looking for.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="artistMusicalStyle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Musical Style</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Pop, Rock" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="artistPreferences"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferences</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Instruments, tempo, themes" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="desiredMood"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired Mood</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Energetic, relaxing" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Thinking...' : 'Ask ARIA'}
                <Icons.aria className="ml-2 h-4 w-4" />
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <div className="md:col-span-2 space-y-8">
        {loading && <ResultsSkeleton />}
        {result && (
          <div className="space-y-8 animate-in fade-in-50 duration-500">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-primary">Suggested Tracks</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-2 pl-5">
                  {result.suggestedTracks.map((track, i) => <li key={i}>{track}</li>)}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-accent">Custom Soundtrack</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{result.customSoundtrackDescription}</p>
              </CardContent>
            </Card>
          </div>
        )}
        {!loading && !result && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                <Icons.aria className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">ARIA's suggestions will appear here.</p>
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
                    <Skeleton className="h-4 w-4/5" />
                </CardContent>
            </Card>
        </div>
    )
}
