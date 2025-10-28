
'use client';

import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { assembleAlbumAction, onTrackUploadAction } from '@/app/actions';
import { type AssembleAlbumOutput } from '@/lib/firebase-schema';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { useAuth } from '@/components/firebase-provider';

export function AlbumAssembler() {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [result, setResult] = useState<AssembleAlbumOutput | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const onDrop = (acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'audio/*': [] },
  });
  
  const handleAssemble = async () => {
    if (files.length === 0 || !user) {
      toast({ variant: 'destructive', title: 'Prerequisites not met', description: 'Please upload some tracks and ensure you are logged in.' });
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const trackIds: string[] = [];
      
      // Use a for...of loop to process tracks sequentially and avoid race conditions.
      for (const [index, file] of files.entries()) {
        setLoadingMessage(`Uploading and analyzing track ${index + 1} of ${files.length}: ${file.name}`);
        
        // In a real app, you would upload to Cloud Storage and get a path.
        // We simulate this and call the onTrackUpload flow.
        const response = await onTrackUploadAction({
          artistId: user.uid,
          artistName: user.displayName || 'Unknown Artist',
          title: file.name.replace(/\.[^/.]+$/, ""), // remove file extension
          storagePath: `tracks/${user.uid}/${file.name}`,
          artworkPath: `artwork/${user.uid}/${file.name}.jpg`, // dummy path
        });

        if (response.success && response.success.trackId) {
          trackIds.push(response.success.trackId);
        } else {
          throw new Error(response.error || `Failed to process ${file.name}`);
        }
      }

      setLoadingMessage('Assembling album...');
      const assembleResponse = await assembleAlbumAction({ trackIds });

      if (assembleResponse.success) {
        setResult(assembleResponse.success);
      } else {
        throw new Error(assembleResponse.error);
      }
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Assembly Failed', description: error.message });
    } finally {
        setLoading(false);
        setLoadingMessage('');
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">1. Upload Tracks</CardTitle>
          <CardDescription>Drag and drop your audio files here.</CardDescription>
        </CardHeader>
        <CardContent>
          <div {...getRootProps()} className={`p-10 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
            <input {...getInputProps()} />
            <Icons.upload className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">{isDragActive ? 'Drop the files here...' : 'Drag \'n\' drop some files here, or click to select files'}</p>
          </div>
          {files.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold">Selected Tracks:</h4>
              <ul className="mt-2 list-disc list-inside text-sm text-muted-foreground">
                {files.map((file, i) => <li key={i}>{file.name}</li>)}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="flex justify-center">
        <Button onClick={handleAssemble} disabled={loading || files.length === 0} size="lg">
          {loading ? <Icons.spinner className="animate-spin" /> : <Icons.aria />}
          <span className="ml-2">{loading ? loadingMessage : 'Assemble Album'}</span>
        </Button>
      </div>

      {loading && !result && <ResultsSkeleton />}
      {result && (
        <Card className="animate-in fade-in-50 duration-500">
            <CardHeader>
                <CardTitle className="font-headline text-primary text-3xl">{result.albumTitle}</CardTitle>
                <CardDescription>Your AI-generated album is ready.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
                <div>
                    <h3 className="font-semibold text-lg mb-2">Generated Tracklist</h3>
                    <ol className="list-decimal list-inside space-y-1">
                        {result.tracklist.sort((a,b) => a.sequence - b.sequence).map(track => (
                            <li key={track.sequence}>{track.newName}</li>
                        ))}
                    </ol>
                </div>
                <div>
                    <h3 className="font-semibold text-lg mb-4">Choose Your Album Art</h3>
                    <div className="grid grid-cols-2 gap-4">
                        {result.artworkUrls.map((url, i) => (
                            <div key={i} className="aspect-square w-full overflow-hidden rounded-lg border cursor-pointer hover:ring-2 hover:ring-primary transition-all">
                                <Image src={url} alt={`Album art option ${i+1}`} width={500} height={500} className="object-cover w-full h-full" />
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}

function ResultsSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
            </CardHeader>
            <CardContent className="space-y-8">
                <div>
                    <Skeleton className="h-6 w-1/3 mb-4" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </div>
                <div>
                    <Skeleton className="h-6 w-1/2 mb-4" />
                    <div className="grid grid-cols-2 gap-4">
                        <Skeleton className="aspect-square w-full" />
                        <Skeleton className="aspect-square w-full" />
                        <Skeleton className="aspect-square w-full" />
                        <Skeleton className="aspect-square w-full" />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
