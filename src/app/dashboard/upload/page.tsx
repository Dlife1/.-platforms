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

const tracks = [
  {
    title: 'Data Bloom',
    album: 'Aethelred/Dax Collab',
    status: 'Live',
    earnings: '$2,142.00',
  },
  {
    title: 'mind flipping',
    album: 'Single',
    status: 'Processing',
    earnings: '$0.00',
  },
  {
    title: 'Starlight Echoes',
    album: 'Neon Dreams',
    status: 'Live',
    earnings: '$1,250.00',
  },
  {
    title: 'Digital Sunset',
    album: 'Neon Dreams',
    status: 'Live',
    earnings: '$875.50',
  },
  {
    title: 'Future Nostalgia',
    album: 'Unreleased',
    status: 'Draft',
    earnings: '$0.00',
  },
];

export default function UploadPage() {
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
              {tracks.map((track) => (
                <TableRow key={track.title}>
                  <TableCell className="font-medium">{track.title}</TableCell>
                  <TableCell>{track.album}</TableCell>
                  <TableCell>
                    <Badge variant={
                        track.status === 'Live' ? 'default' 
                        : track.status === 'Processing' ? 'secondary' 
                        : 'outline'
                    }
                    className={
                      track.status === 'Live' ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                      : track.status === 'Processing' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                      : ''
                    }
                    >
                      {track.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{track.earnings}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
