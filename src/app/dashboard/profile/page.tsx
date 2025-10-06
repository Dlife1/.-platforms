'use client';

import Image from "next/image";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Icons, Icon } from "@/components/icons";
import { useAuth } from "@/components/firebase-provider";
import { useCollection, useDocumentData } from 'react-firebase-hooks/firestore';
import { collection, query, where, orderBy, limit, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from "@/components/ui/skeleton";
import { Mission, Artist } from "@/lib/firebase-schema";
import seedData from '@/lib/placeholder-images.json';
import { Globe } from "lucide-react";

const FeedItem = ({ icon: Icon, text, time }: { icon: Icon, text: string, time: string }) => (
    <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
            <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="flex-1">
            <p className="text-sm">{text}</p>
            <p className="text-xs text-muted-foreground">{time}</p>
        </div>
    </div>
)

const feed = [
  {
    icon: Icons.music,
    text: "Your collaboration track 'Data Bloom' with Aethelred/Dax is now live!",
    time: "Just now",
  },
  {
    icon: Icons.upload,
    text: "'mind flipping' has been sent to processing for a rapid follow-up release.",
    time: "1 minute ago",
  },
  {
    icon: Icons.dollarSign,
    text: "Received a six-figure payout from the 'Dimension 2' commercial deal.",
    time: "8 hours ago",
  },
  {
    icon: Icons.users,
    text: "You gained 1,200 new followers after the 'Data Bloom' announcement.",
    time: "1 day ago",
  },
  {
    icon: Icons.pitch,
    text: "Your pitch for 'Digital Sunset' was opened by the 'Retro Vibes' curator.",
    time: "2 days ago",
  },
];


export default function ProfilePage() {
  const { user } = useAuth();
  
  const missionsQuery = user && db ? query(
    collection(db, 'missions'),
    where('artistId', '==', user.uid),
    orderBy('timestamp', 'desc'),
    limit(5)
  ) : null;
  const [missionsSnapshot, loadingMissions] = useCollection(missionsQuery);
  
  const artistDocRef = user && db ? doc(db, 'artists', user.uid) : null;
  const [artistData, loadingArtist] = useDocumentData(artistDocRef);

  const getInitials = (name?: string | null) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0];
    }
    return name.substring(0, 2);
  }

  const calculateProgress = (mission: Mission) => {
      // Dummy logic for progress calculation
      if (mission.status === 'Success') return 100;
      if (mission.title.includes('Listeners')) return 45;
      if (mission.title.includes('Cohort')) return 15;
      if (mission.title.includes('Launch')) return 25;
      return 0;
  }
  
  const artist = artistData as Artist | undefined;

  return (
    <div className="space-y-8">
      <Card className="overflow-hidden">
        <div className="h-48 w-full bg-gradient-to-r from-primary to-accent">
            <Image
                src={seedData.images.artistBanner}
                alt="Artist banner"
                width={1200}
                height={400}
                data-ai-hint="abstract vibrant"
                className="w-full h-full object-cover"
            />
        </div>
        <div className="p-6">
            <div className="flex items-end gap-4 -mt-20">
                <Avatar className="h-28 w-28 border-4 border-background">
                    <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || 'User'} />
                    <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-3xl font-headline font-bold">{user?.displayName}</h1>
                    <div className="flex items-center gap-4 text-muted-foreground">
                        <p>{user?.email}</p>
                        {artist?.website && (
                           <>
                             <span className="text-xs">&#9679;</span>
                             <Link href={artist.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary transition-colors">
                                <Globe className="h-4 w-4" />
                                <span>{artist.website.replace(/^(https?:\/\/)/, '')}</span>
                            </Link>
                           </>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Active Missions</CardTitle>
                    <CardDescription>Your current objectives to grow your influence.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {loadingMissions && Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="space-y-2">
                            <Skeleton className="h-5 w-3/4" />
                            <Skeleton className="h-2.5 w-full" />
                            <Skeleton className="h-4 w-full" />
                        </div>
                    ))}
                    {!loadingMissions && missionsSnapshot?.docs.map((doc) => {
                        const mission = doc.data() as Mission;
                        const progress = calculateProgress(mission);
                        return (
                            <div key={doc.id}>
                                <div className="flex justify-between mb-1">
                                    <span className="text-base font-medium text-primary">{mission.title}</span>
                                    <span className="text-sm font-medium">{progress}%</span>
                                </div>
                                <div className="w-full bg-muted rounded-full h-2.5">
                                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                </div>
                                <p className="text-sm text-muted-foreground mt-2">{mission.description}</p>
                            </div>
                        )
                    })}
                     {!loadingMissions && missionsSnapshot?.empty && (
                        <p className="text-muted-foreground text-center">No active missions found.</p>
                     )}
                </CardContent>
            </Card>
        </div>

        <div className="space-y-8 lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Live Feed</CardTitle>
                    <CardDescription>A real-time log of your recent activity and achievements.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        {feed.map((item, index) => (
                            <FeedItem key={index} icon={item.icon} text={item.text} time={item.time} />
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
