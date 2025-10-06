'use client';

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


export default function UploadPage() {
    const { user } = useAuth();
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

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Upload New Music</CardTitle>
          <CardDescription>
            Provide your music, artwork, and metadata. We'll handle the rest.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="song-title">Song Title</Label>
                <Input id="song-title" placeholder="Enter song title" />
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
              <Button className="w-full md:w-auto">
                <Icons.upload className="mr-2 h-4 w-4" />
                Upload Track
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
                    <TableRow key={doc.id}>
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
  );
}
