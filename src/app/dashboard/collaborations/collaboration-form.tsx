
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
import { discoverCollaborationOpportunitiesAction } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import { DiscoverCollaborationOpportunitiesOutput } from '@/ai/flows/discover-collaboration-opportunities';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Users, Star } from 'lucide-react';

const formSchema = z.object({
  artistName: z.string().min(1, 'Artist name is required'),
  artistMusicalStyle: z.string().min(1, 'Musical style is required'),
  artistAudienceDemographics: z.string().min(1, 'Audience demographics are required'),
  desiredCollaborationType: z.string().min(1, 'Collaboration type is required'),
  pastCollaborators: z.array(z.string()).optional(),
  spotifyArtistURI: z.string().min(1, 'Spotify URI is required'),
});

export function CollaborationForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiscoverCollaborationOpportunitiesOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      artistName: 'Luna Vale',
      artistMusicalStyle: 'Ethereal wave, dream pop with folk influences.',
      artistAudienceDemographics: 'Primarily female, ages 18-28, concentrated in North America and UK.',
      desiredCollaborationType: 'Vocal feature on an electronic track or co-writing with a folk artist.',
      pastCollaborators: ['Stellantis', 'Ghostly Kisses'],
      spotifyArtistURI: 'spotify:artist:9876zyxw',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await discoverCollaborationOpportunitiesAction({
      ...values,
      pastCollaborators: values.pastCollaborators || [],
    });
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
          <CardTitle className="font-headline">Artist Profile</CardTitle>
          <CardDescription>Provide details to find the best collaboration matches.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="artistName" render={({ field }) => (
                <FormItem><FormLabel>Artist Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="artistMusicalStyle" render={({ field }) => (
                <FormItem><FormLabel>Musical Style</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="artistAudienceDemographics" render={({ field }) => (
                <FormItem><FormLabel>Audience Demographics</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="desiredCollaborationType" render={({ field }) => (
                <FormItem><FormLabel>Desired Collaboration Type</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="pastCollaborators" render={({ field }) => (
                <FormItem><FormLabel>Past Collaborators (comma-separated)</FormLabel><FormControl><Input {...field} onChange={(e) => field.onChange(e.target.value.split(',').map(s => s.trim()))} /></FormControl><FormMessage /></FormItem>
              )} />
               <FormField control={form.control} name="spotifyArtistURI" render={({ field }) => (
                <FormItem><FormLabel>Spotify Artist URI</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Discovering...' : 'Discover Collaborations'}
                <Users className="ml-2 h-4 w-4" />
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
              <CardTitle className="font-headline text-primary">Collaboration Opportunities</CardTitle>
              <CardDescription>Top potential partners based on your profile.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {result.suggestions.map((suggestion, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-lg">{suggestion.suggestedArtistName}</h4>
                      <Badge variant="secondary">{suggestion.collaborationType}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-400">
                        <Star className="h-5 w-5 fill-current" />
                        <span className="font-bold text-lg">{suggestion.fitScore}</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{suggestion.synergyRationale}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
        {!loading && !result && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                <Users className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">Collaboration suggestions will appear here.</p>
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
                            <div className="space-y-2">
                                <Skeleton className="h-5 w-32" />
                                <Skeleton className="h-5 w-24" />
                            </div>
                            <Skeleton className="h-8 w-16" />
                        </div>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
