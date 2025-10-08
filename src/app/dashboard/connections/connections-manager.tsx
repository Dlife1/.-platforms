'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Link, CheckCircle, XCircle, Download } from 'lucide-react';
import { useAuth } from '@/components/firebase-provider';
import { useDocumentData } from 'react-firebase-hooks/firestore';
import { doc } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Artist } from '@/lib/firebase-schema';
import { useThirdPartyAuth } from '@/hooks/use-third-party-auth';
import { useToast } from '@/hooks/use-toast';

const ServiceConnectionCard = ({
  title,
  description,
  icon,
  isConnected,
  onConnect,
  loading,
  lastSync,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  isConnected: boolean | undefined;
  onConnect: () => void;
  loading: boolean;
  lastSync?: string;
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
        <div className="space-y-1.5">
          <CardTitle className="font-headline flex items-center gap-2">
            {icon}
            {title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {loading ? (
            <Skeleton className="h-6 w-24" />
        ) : (
            <Badge variant={isConnected ? 'default' : 'secondary'} className={isConnected ? "bg-green-500/20 text-green-400 border-green-500/30" : ""}>
                {isConnected ? <CheckCircle className="mr-1 h-3 w-3" /> : <XCircle className="mr-1 h-3 w-3" />}
                {isConnected ? 'Connected' : 'Not Connected'}
            </Badge>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
            <Button onClick={onConnect} disabled={loading || isConnected}>
              {isConnected ? 'Sync Data' : `Connect to ${title}`}
              <Link className="ml-2 h-4 w-4" />
            </Button>
            {isConnected && lastSync && (
                <p className="text-xs text-muted-foreground">Last sync: {new Date(lastSync).toLocaleString()}</p>
            )}
        </div>
      </CardContent>
    </Card>
  );
};

export function ConnectionsManager() {
    const { user } = useAuth();
    const artistDocRef = user && db ? doc(db, 'artists', user.uid) : null;
    const [artistData, artistLoading] = useDocumentData(artistDocRef);
    const { toast } = useToast();
    
    const {
        spotifyConnected,
        appleMusicConnected,
        youtubeConnected,
        authLoading,
        handleConnectSpotify,
        handleConnectAppleMusic,
        handleConnectYouTube
    } = useThirdPartyAuth(user, artistData as Artist | undefined);


    const handleExport = () => {
        if (!artistData) return;
        const data = artistData as Artist;
        const headers = ['Platform', 'Monthly Listeners', 'Total Streams', 'Last Sync'];
        const rows = [
            ['Spotify', data.monthlyListeners || 0, data.totalStreams || 0, data.lastSpotifySync ? new Date(data.lastSpotifySync).toLocaleString() : 'Never'],
            ['Apple Music', data.monthlyListeners || 0, data.totalStreams || 0, data.lastAppleMusicSync ? new Date(data.lastAppleMusicSync).toLocaleString() : 'Never'],
            ['YouTube', data.monthlyListeners || 0, data.totalStreams || 0, data.lastYouTubeSync ? new Date(data.lastYouTubeSync).toLocaleString() : 'Never'],
        ];

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `linkz-analytics-${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    const isLoading = artistLoading || authLoading;

  return (
    <div className="space-y-6">
        <div className="flex justify-end">
            <Button onClick={handleExport} disabled={isLoading || (!spotifyConnected && !appleMusicConnected && !youtubeConnected)}>
                <Download className="mr-2 h-4 w-4" />
                Export Analytics
            </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
          <ServiceConnectionCard
            title="Spotify"
            description="Sync your Spotify for Artists data, including streams and listener demographics."
            icon={<Icons.logo className="w-6 h-6 text-green-500" />}
            isConnected={spotifyConnected}
            onConnect={handleConnectSpotify}
            loading={isLoading}
            lastSync={artistData?.lastSpotifySync}
          />
          <ServiceConnectionCard
            title="Apple Music"
            description="Connect your Apple Music for Artists profile to import your analytics."
            icon={<Icons.logo className="w-6 h-6 text-red-500" />}
            isConnected={appleMusicConnected}
            onConnect={handleConnectAppleMusic}
            loading={isLoading}
             lastSync={artistData?.lastAppleMusicSync}
          />
          <ServiceConnectionCard
            title="YouTube"
            description="Link your official artist channel to analyze video performance and subscribers."
            icon={<Icons.logo className="w-6 h-6 text-blue-500" />}
            isConnected={youtubeConnected}
            onConnect={handleConnectYouTube}
            loading={isLoading}
             lastSync={artistData?.lastYouTubeSync}
          />
        </div>
    </div>
  );
}
