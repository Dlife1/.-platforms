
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/firebase-provider';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { YouTubeOpportunity } from '@/lib/firebase-schema';
import { Skeleton } from '@/components/ui/skeleton';
import { ExternalLink, Send } from 'lucide-react';
import Link from 'next/link';

export default function MissionControlPage() {
    const { user } = useAuth();
    const opportunitiesQuery = user && db ? query(
        collection(db, 'youtube_opportunities'),
        where('artistId', '==', user.uid),
        orderBy('relevanceScore', 'desc')
    ) : null;

    const [opportunitiesSnapshot, loading] = useCollection(opportunitiesQuery);

    const getStatusVariant = (status: YouTubeOpportunity['pitchStatus']) => {
        switch (status) {
            case 'Identified': return 'outline';
            case 'Sent': return 'secondary';
            case 'Viewed': return 'default';
            case 'Replied': return 'default';
            case 'Placed': return 'default';
            default: return 'outline';
        }
    };
    
    const getStatusClass = (status: YouTubeOpportunity['pitchStatus']) => {
        switch (status) {
            case 'Placed': return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'Replied': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'Viewed': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
            default: return '';
        }
    }

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Mission Control</h2>
                <p className="text-muted-foreground">
                    Manage your outreach and track pitch status for opportunities identified by the Synergy Radar.
                </p>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">YouTube Placement Radar</CardTitle>
                    <CardDescription>Targeted opportunities for playlist and video placements.</CardDescription>
                </CardHeader>
                <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Channel</TableHead>
                        <TableHead>Video</TableHead>
                        <TableHead>Subscribers</TableHead>
                        <TableHead>Relevance</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading && Array.from({length: 5}).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                            </TableRow>
                        ))}
                        {opportunitiesSnapshot?.docs.map((doc) => {
                            const opp = doc.data() as YouTubeOpportunity;
                            return (
                                <TableRow key={doc.id}>
                                    <TableCell className="font-medium">{opp.channelTitle}</TableCell>
                                    <TableCell className="truncate max-w-xs">{opp.videoTitle}</TableCell>
                                    <TableCell>{(opp.subscriberCount / 1000).toFixed(1)}k</TableCell>
                                    <TableCell>{(opp.relevanceScore * 100).toFixed(0)}%</TableCell>
                                    <TableCell>
                                        <Badge variant={getStatusVariant(opp.pitchStatus)} className={getStatusClass(opp.pitchStatus)}>
                                            {opp.pitchStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`https://youtube.com/watch?v=${opp.videoId}`} target="_blank">
                                                <ExternalLink className="mr-2 h-3 w-3" />
                                                View
                                            </Link>
                                        </Button>
                                         <Button size="sm">
                                            <Send className="mr-2 h-3 w-3" />
                                            Pitch
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                        {!loading && opportunitiesSnapshot?.empty && (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    The Radar is scanning. Opportunities will appear here soon.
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
