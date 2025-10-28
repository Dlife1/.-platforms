'use client';

import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDropzone } from 'react-dropzone';
import Image from 'next/image';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { dreamTrackAction } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import { DreamTrackOutput } from '@/ai/flows/dream-track-flow';
import { useToast } from '@/hooks/use-toast';
import { Film, Upload, X } from 'lucide-react';

const formSchema = z.object({
  prompt: z.string().min(1, 'A prompt is required to generate the video.'),
  imageDataUri: z.string().optional(),
});

export function DreamTrackForm() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DreamTrackOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: "A cinematic shot of a vintage car driving down a deserted road at sunset, epic lighting.",
      imageDataUri: undefined,
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        setPreview(dataUri);
        form.setValue('imageDataUri', dataUri);
      };
      reader.readAsDataURL(file);
    }
  }, [form]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
  });
  
  const clearImage = () => {
    setPreview(null);
    form.setValue('imageDataUri', undefined);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await dreamTrackAction(values);
    if (response.success) {
      setResult(response.success);
      toast({ title: "DreamTrack Video Generated!", description: "Your video is ready to view."});
    } else {
      toast({ variant: 'destructive', title: 'Error Generating Video', description: response.error });
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <Card>
            <CardHeader>
            <CardTitle className="font-headline">Video Prompt</CardTitle>
            <CardDescription>Describe the video you want to create. You can optionally provide an image as a starting point.</CardDescription>
            </CardHeader>
            <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="prompt" render={({ field }) => (
                    <FormItem><FormLabel>Prompt</FormLabel><FormControl><Textarea {...field} rows={4} placeholder="e.g., A majestic dragon soaring over a mystical forest at dawn." /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" disabled={loading} className="w-full">
                    {loading ? 'Generating...' : 'Create DreamTrack'}
                    <Film className="ml-2 h-4 w-4" />
                </Button>
                </form>
            </Form>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Reference Image (Optional)</CardTitle>
                <CardDescription>Upload an image to animate or use as inspiration.</CardDescription>
            </CardHeader>
            <CardContent>
                {preview ? (
                    <div className="relative">
                        <Image src={preview} alt="Image preview" width={500} height={500} className="rounded-md w-full h-auto" />
                        <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={clearImage}>
                            <X className="h-4 w-4"/>
                        </Button>
                    </div>
                ) : (
                    <div {...getRootProps()} className={`p-10 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                        <input {...getInputProps()} />
                        <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                        <p className="mt-4 text-sm text-muted-foreground">{isDragActive ? 'Drop the image here...' : 'Drag & drop an image, or click to select'}</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
      <div className="space-y-8">
        {loading && <ResultsSkeleton />}
        {result && (
          <Card className="animate-in fade-in-50 duration-500 sticky top-24">
            <CardHeader>
              <CardTitle className="font-headline text-primary">Your DreamTrack is Ready</CardTitle>
              <CardDescription>This AI-generated video is ready for your social channels.</CardDescription>
            </CardHeader>
            <CardContent>
              {result.videoUrl && (
                <video controls autoPlay loop muted playsInline className="w-full rounded-lg border bg-black">
                  <source src={result.videoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              )}
            </CardContent>
          </Card>
        )}
        {!loading && !result && (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full sticky top-24">
                <Film className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">Your generated video will appear here.</p>
            </div>
        )}
      </div>
    </div>
  );
}

function ResultsSkeleton() {
    return (
        <Card className="sticky top-24">
            <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-1" />
            </CardHeader>
            <CardContent className="space-y-6">
                <Skeleton className="w-full aspect-[9/16]" />
            </CardContent>
        </Card>
    )
}
