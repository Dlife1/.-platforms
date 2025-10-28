'use client';
import { useAuth } from '@/components/firebase-provider';
import { db } from '@/lib/firebase-client';
import { Artist, Mission } from '@/lib/firebase-schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { useCollection, useDocument } from 'react-firebase-hooks/firestore';
import { CheckCircle, Zap, Search } from 'lucide-react';
import React from 'react';

// Mock Data for chart as Firestore doesn't have time-series data
const streamHistory = [
    { streams: 50123 }, { streams: 52345 }, { streams: 51789 }, { streams: 53987 }, { streams: 55123 }, 
    { streams: 58765 }, { streams: 60123 }, { streams: 62345 }, { streams: 61789 }, { streams: 63987 }, 
    { streams: 65123 }, { streams: 68765 }, { streams: 70123 }, { streams: 72345 }, { streams: 71789 }, 
    { streams: 73987 }, { streams: 75123 }, { streams: 78765 }, { streams: 80123 }, { streams: 82345 }, 
    { streams: 81789 }, { streams: 83987 }, { streams: 85123 }, { streams: 88765 }, { streams: 90123 }, 
    { streams: 92345 }, { streams: 91789 }, { streams: 93987 }, { streams: 95123 }, { streams: 99850 }
].map((item, index) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - index));
    return {
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        ...item
    };
});

const chartConfig = {
  streams: {
    label: 'Streams',
    color: 'hsl(var(--primary))',
  },
};


// Components
const Header = ({ artist }: { artist: Artist | undefined }) => (
    <header className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold text-white">Creator Dashboard</h1>
            <p className="text-slate-400">Welcome back, Orchestrator. Displaying live data...</p>
        </div>
        <div className="flex items-center space-x-4">
            <span className="text-white font-semibold">{artist?.displayName}</span>
            <img src={`https://avatar.vercel.sh/${artist?.displayName}.png`} alt="User Avatar" className="rounded-full h-10 w-10"></img>
        </div>
    </header>
);

const KeyMetrics = ({ artist, loading }: { artist: Artist | undefined, loading: boolean }) => {
    const formatNumber = (num: number = 0) => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num;
    }
    
    if (loading) return (
        <Card className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <CardHeader className="p-0 mb-4"><Skeleton className="h-6 w-1/2" /></CardHeader>
            <CardContent className="p-0 grid grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-slate-900 p-4 rounded-lg space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-8 w-1/2" />
                    </div>
                ))}
            </CardContent>
        </Card>
    );

    return (
        <Card className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg font-semibold text-white">Lifetime Performance</CardTitle>
            </CardHeader>
            <CardContent className="p-0 grid grid-cols-2 gap-4">
                <div className="bg-slate-900 p-4 rounded-lg">
                    <p className="text-sm text-cyan-400 font-medium">Total Streams</p>
                    <p className="text-2xl font-bold text-white">{formatNumber(artist?.totalStreams)}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-lg">
                    <p className="text-sm text-cyan-400 font-medium">Monthly Listeners</p>
                    <p className="text-2xl font-bold text-white">{formatNumber(artist?.monthlyListeners)}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-lg">
                    <p className="text-sm text-cyan-400 font-medium">Merch Orders</p>
                    <p className="text-2xl font-bold text-white">{formatNumber(artist?.totalMerchOrders)}</p>
                </div>
                <div className="bg-slate-900 p-4 rounded-lg">
                    <p className="text-sm text-cyan-400 font-medium">IAED Balance</p>
                    <p className="text-2xl font-bold text-white">${artist?.availableBalanceUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
            </CardContent>
        </Card>
    );
};

const missionIcons: { [key: string]: React.FC<any> } = {
    "Pioneer": CheckCircle,
    "Synergy": Zap,
    "Genesis": Search,
    "default": CheckCircle,
};

const missionColors: { [key: string]: string } = {
    "Pioneer": "text-green-400 bg-green-500/20",
    "Synergy": "text-blue-400 bg-blue-500/20",
    "Genesis": "text-yellow-400 bg-yellow-500/20",
    "default": "text-gray-400 bg-gray-500/20",
};


const ActiveMissions = ({ missions, loading }: { missions: Mission[] | undefined, loading: boolean }) => {

    const getMissionIcon = (title: string) => {
        if (title.includes("Pioneer")) return missionIcons.Pioneer;
        if (title.includes("Synergy")) return missionIcons.Synergy;
        if (title.includes("Genesis")) return missionIcons.Genesis;
        return missionIcons.default;
    };
    
    const getMissionColor = (title: string) => {
        if (title.includes("Pioneer")) return missionColors.Pioneer;
        if (title.includes("Synergy")) return missionColors.Synergy;
        if (title.includes("Genesis")) return missionColors.Genesis;
        return missionColors.default;
    };

    if (loading) return (
         <Card className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <CardHeader className="p-0 mb-4"><Skeleton className="h-6 w-1/3" /></CardHeader>
            <CardContent className="p-0 space-y-4">
                 {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <div className="space-y-2">
                           <Skeleton className="h-4 w-48" />
                           <Skeleton className="h-4 w-64" />
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );

    return (
        <Card className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg font-semibold text-white">Active Missions</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
                {missions?.map((mission, i) => {
                    const Icon = getMissionIcon(mission.title);
                    const colorClass = getMissionColor(mission.title);
                    return (
                        <div key={i} className="flex items-center space-x-3">
                            <div className={`p-2 rounded-full ${colorClass}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-semibold text-white">{mission.title}</p>
                                <p className="text-sm text-slate-400">{mission.description}</p>
                            </div>
                        </div>
                    )
                })}
                {missions?.length === 0 && <p className="text-slate-400">No active missions.</p>}
            </CardContent>
        </Card>
    );
};

const StreamChart = () => (
    <Card className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <CardHeader className="p-0 mb-4">
            <CardTitle className="text-lg font-semibold text-white">Stream Performance (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent className="p-0 h-[350px]">
            <ChartContainer config={chartConfig} className="h-full w-full">
                <AreaChart data={streamHistory} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="fillStreams" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-streams)" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="var(--color-streams)" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="rgba(255, 255, 255, 0.1)" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => value.slice(0, 3)} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                    <Area dataKey="streams" type="natural" fill="url(#fillStreams)" stroke="var(--color-streams)" stackId="a" />
                </AreaChart>
            </ChartContainer>
        </CardContent>
    </Card>
);

const RecentActivity = () => {
    // This is mock data as we don't have a live activity feed in Firestore
    const activityLog = [
        { time: "[11:41 AM]", text: "DEPLOYMENT: CI/CD pipeline triggered by 'First Commit' for Gresham Protocol.", color: "text-white" },
        { time: "[09:10 AM]", text: "PAYOUT: Live AP2 transaction for $100.00 to $ZacharyDWatts7 completed successfully.", color: "text-green-400" },
        { time: "[3 days ago]", text: "MISSION: 'Operation: High-Tempo Synergy' initiated. Rhyme Flow & Vector Prime collaboration proposed.", color: "text-cyan-400" },
        { time: "[4 days ago]", text: "ONBOARDING: Final artist 'Circuit Siren' successfully onboarded. Second Cohort is complete.", color: "text-white" },
    ];

    return (
        <Card className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg font-semibold text-white">Recent Platform Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <ul className="space-y-3 text-sm">
                    {activityLog.map((item, i) => (
                         <li key={i} className="flex items-start space-x-3">
                            <span className="font-mono text-xs text-slate-500">{item.time}</span>
                            <p><span className={`font-semibold ${item.color}`}>{item.text.split(':')[0]}:</span>{item.text.substring(item.text.indexOf(':') + 1)}</p>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}

export default function GreshamDashboardPage() {
    const { user } = useAuth();
    const artistRef = user ? db.collection('artists').doc(user.uid) : null;
    const [artistDoc, artistLoading] = useDocument(artistRef);
    const artistData = artistDoc?.data() as Artist | undefined;
    
    const missionsQuery = user ? query(
        collection(db, "missions"),
        where("artistId", "==", user.uid),
        orderBy("timestamp", "desc"),
        limit(3)
    ) : null;
    const [missionsSnapshot, missionsLoading] = useCollection(missionsQuery);
    const missions = missionsSnapshot?.docs.map(doc => doc.data() as Mission);

    return (
        <div className="-m-4 md:-m-8 p-4 md:p-8 bg-slate-900 text-slate-400 min-h-screen font-sans">
             <div className="container mx-auto">
                <Header artist={artistData} />
                <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <KeyMetrics artist={artistData} loading={artistLoading} />
                        <ActiveMissions missions={missions} loading={missionsLoading} />
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        <StreamChart />
                        <RecentActivity />
                    </div>
                </main>
             </div>
        </div>
    );
}
