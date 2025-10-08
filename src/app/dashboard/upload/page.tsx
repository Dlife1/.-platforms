
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { useAuth } from '@/components/firebase-provider';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Track } from '@/lib/firebase-schema';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { onTrackUploadAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';


const MetadataDisplay = ({ track }: { track: Track }) => {
    if (!track.metadata) {
      return <p>No metadata available for this track.</p>;
    }
  
    const { coreAnalysis, semanticEnrichment, forwardThinkingLayers, jsonLd, associatedMedia } = track.metadata;
  
    return (
      <ScrollArea className="h-[70vh] pr-6">
        <div className="space-y-6">
          <section>
            <h3 className="text-lg font-semibold font-headline text-primary mb-2">Core Analysis</h3>
            <div className="text-sm space-y-1 bg-muted/50 p-4 rounded-md">
              <p><strong>Content:</strong> {coreAnalysis.content}</p>
              <p><strong>Technical:</strong> {coreAnalysis.technical}</p>
              <p><strong>Structural:</strong> {coreAnalysis.structural}</p>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline text-accent mb-2">Semantic Enrichment</h3>
            <div className="text-sm space-y-2 bg-muted/50 p-4 rounded-md">
              <div>
                <strong>Alternative Titles:</strong>
                <ul className="list-disc list-inside pl-2">
                  {semanticEnrichment.titles.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
              <div>
                <strong>Tags:</strong>
                <div className="flex flex-wrap gap-1 mt-1">
                  {semanticEnrichment.tags.map((t, i) => <Badge key={i} variant="secondary">{t}</Badge>)}
                </div>
              </div>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline mb-2">Forward-Thinking Layers</h3>
             <div className="text-sm space-y-2 bg-muted/50 p-4 rounded-md">
                <p><strong>Accessibility:</strong> {forwardThinkingLayers.accessibility}</p>
                <p><strong>Ethical Provenance:</strong> {forwardThinkingLayers.ethicalProvenance}</p>
            </div>
          </section>
  
          <section>
            <h3 className="text-lg font-semibold font-headline text-primary mb-2">JSON-LD (MusicRecording)</h3>
            <pre className="text-xs bg-muted/50 p-4 rounded-md overflow-x-auto">
              <code>{jsonLd}</code>
            </pre>
          </section>

          {associatedMedia && associatedMedia.length > 0 && (
            <section>
                <h3 className="text-lg font-semibold font-headline text-primary mb-2">Associated Media JSON-LD (ImageObject)</h3>
                {associatedMedia.map((media, i) => (
                    <pre key={i} className="text-xs bg-muted/50 p-4 rounded-md overflow-x-auto">
                        <code>{media}</code>
                    </pre>
                ))}
            </section>
          )}

        </div>
      </ScrollArea>
    );
};


export default function UploadPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isUploading, setIsUploading] = useState(false);
    const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
    const [songTitle, setSongTitle] = useState('');

    const tracksQuery = user && db ? query(
        collection(db, 'tracks'),
        where('artistId', '==', user.uid)
    ) : null;
    const [tracksSnapshot, loadingTracks] = useCollection(tracksQuery);

    const getStatus = (title: string) => {
        if (title.includes('Data Bloom')) return 'Live';
        if (title.includes('mind flipping')) return 'Processing';
        if (title.includes('past now future')) return 'Live';
        if (title.includes('Neon Dreams')) return 'Live';
        if (title.includes('Starlight Echoes')) return 'Processing';
        if (title.includes('Digital Sunset')) return 'Draft';
        return 'Draft';
    }

    const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !songTitle) {
            toast({ variant: 'destructive', title: 'Missing Information', description: 'Please enter a song title.' });
            return;
        }
        setIsUploading(true);
        try {
            const response = await onTrackUploadAction({
                artistId: user.uid,
                artistName: user.displayName || 'Unknown Artist',
                title: songTitle,
                storagePath: `tracks/${user.uid}/${songTitle}.wav`,
                artworkPath: `artwork/${user.uid}/${songTitle}.jpg`,
            });
            if (response.success) {
                toast({ title: 'Upload Successful!', description: `Track "${songTitle}" is now being processed.` });
                setSongTitle('');
            } else {
                throw new Error(response.error || 'Failed to upload track.');
            }
        } catch (error: any) {
             toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
        } finally {
            setIsUploading(false);
        }
    }


  return (
    <>
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Upload New Music</CardTitle>
          <CardDescription>
            Provide your music, artwork, and metadata. We'll handle the rest.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="song-title">Song Title</Label>
                <Input id="song-title" placeholder="Enter song title" value={songTitle} onChange={(e) => setSongTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="album-title">Album / EP (Optional)</Label>
                <Input id="album-title" placeholder="Enter album or EP title" />
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="audio-file">Audio File (WAV, FLAC, MP3)</Label>
                <Input id="audio-file" type="file" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="artwork-file">Artwork (JPG, PNG)</Label>
                <Input id="artwork-file" type="file" />
              </div>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full md:w-auto" disabled={isUploading}>
                {isUploading ? <Icons.spinner className="animate-spin mr-2" /> : <Icons.upload className="mr-2 h-4 w-4" />}
                {isUploading ? 'Processing...' : 'Upload & Analyze'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">My Music</CardTitle>
          <CardDescription>Manage your uploaded tracks and view their status.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Album</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Earnings (30d)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                {loadingTracks && Array.from({length: 3}).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                    </TableRow>
                ))}
              {tracksSnapshot?.docs.map((doc) => {
                const track = doc.data() as Track;
                const status = getStatus(track.title);
                return (
                    <TableRow key={doc.id} onClick={() => setSelectedTrack(track as Track)} className="cursor-pointer">
                        <TableCell className="font-medium">{track.title}</TableCell>
                        <TableCell>{track.title.includes('Data Bloom') ? 'Aethelred/Dax Collab' : 'SYNAPTIC STATIC'}</TableCell>
                        <TableCell>
                        <Badge variant={
                            status === 'Live' ? 'default' 
                            : status === 'Processing' ? 'secondary' 
                            : 'outline'
                        }
                        className={
                        status === 'Live' ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                        : status === 'Processing' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        : ''
                        }
                        >
                        {status}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right">{status === 'Live' ? '$2,142.00' : '$0.00'}</TableCell>
                    </TableRow>
                )
              })}
              {!loadingTracks && tracksSnapshot?.empty && (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        No tracks uploaded yet.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
    <Dialog open={!!selectedTrack} onOpenChange={(open) => !open && setSelectedTrack(null)}>
        <DialogContent className="max-w-3xl">
            <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Metadata for "{selectedTrack?.title}"</DialogTitle>
            <DialogDescription>
                Rich metadata generated by LinkZ AI.
            </DialogDescription>
            </DialogHeader>
            {selectedTrack && <MetadataDisplay track={selectedTrack} />}
        </DialogContent>
    </Dialog>
    </>
  );
}
