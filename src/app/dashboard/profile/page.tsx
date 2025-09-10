'use client';

import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Icons, Icon } from "@/components/icons";
import { useAuth } from "@/components/firebase-provider";

const missions = [
  {
    title: "Launch 'Data Bloom' Successfully",
    progress: 25,
    description: "Marketing strategy is active. Monitor initial stream velocity.",
  },
  {
    title: "Onboard Second Artist Cohort",
    progress: 15,
    description: "Activate the inquiry vetting system to select 5-10 new artists.",
  },
  {
    title: "Reach 50,000 Monthly Listeners",
    progress: 45,
    description: "You're at 22,500 listeners. Keep up the momentum!",
  },
];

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


export default function ProfilePage() {
  const { user } = useAuth();
  
  const getInitials = (name?: string | null) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0];
    }
    return name.substring(0, 2);
  }

  return (
    <div className="space-y-8">
      <Card className="overflow-hidden">
        <div className="h-48 w-full bg-gradient-to-r from-primary to-accent">
            <Image
                src="https://picsum.photos/seed/banner/1200/400"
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
                    <p className="text-muted-foreground">{user?.email}</p>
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
                    {missions.map((mission, index) => (
                        <div key={index}>
                            <div className="flex justify-between mb-1">
                                <span className="text-base font-medium text-primary">{mission.title}</span>
                                <span className="text-sm font-medium">{mission.progress}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2.5">
                                <div className="bg-primary h-2.5 rounded-full" style={{ width: `${mission.progress}%` }}></div>
                            </div>
                            <p className="text-sm text-muted-foreground mt-2">{mission.description}</p>
                        </div>
                    ))}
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
