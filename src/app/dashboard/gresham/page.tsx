
'use client';
import { useAuth } from '@/components/firebase-provider';
import { db } from '@/lib/firebase-client';
import { Artist, Mission } from '@/lib/firebase-schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { collection, query, where, orderBy, limit, doc } from 'firebase/firestore';
import { useCollection, useDocument } from 'react-firebase-hooks/firestore';
import { CheckCircle, Zap, Search, BrainCircuit, AlertTriangle, Target, Briefcase } from 'lucide-react';
import React from 'react';
import Image from 'next/image';

// --- Hardcoded Data based on the provided HTML ---
const protocolMemory = {
    criticalMilestone: "1 Million Streams (SYNAPTIC STATIC) crossed, confirming audience retention.",
    financialStatus: "IAED Ignition Card is active, validating the AP2 protocol in a real-time FinTech environment.",
    strategicDilemma: "Next Move: Video Content Integration vs. Brand Partnership Execution.",
    currentFocus: "Targeting Hyperion Audio Solutions for Operation: Equity Lock."
};

const activityLog = [
    { time: "[11:41 AM]", text: "DEPLOYMENT: CI/CD pipeline triggered by 'First Commit' for Gresham Protocol.", color: "text-white" },
    { time: "[09:10 AM]", text: "PAYOUT: Live AP2 transaction for $100.00 to $ZacharyDWatts7 completed successfully.", color: "text-green-400" },
    { time: "[3 days ago]", text: "MISSION: 'Operation: High-Tempo Synergy' initiated. Rhyme Flow & Vector Prime collaboration proposed.", color: "text-cyan-400" },
    { time: "[4 days ago]", text: "ONBOARDING: Final artist 'Circuit Siren' successfully onboarded. Second Cohort is complete.", color: "text-white" },
];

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
    color: '#06b6d4',
  },
};

// --- Helper Components ---
const Header = ({ artist, loading }: { artist: Artist | undefined, loading: boolean }) => (
    <header className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold text-white">Creator Dashboard</h1>
            <p className="text-slate-400">Welcome back, Orchestrator. Displaying live data...</p>
        </div>
        <div className="flex items-center space-x-4">
            {loading ? <Skeleton className="h-6 w-24" /> : <span className="text-white font-semibold">{artist?.displayName}</span>}
            {loading ? <Skeleton className="h-10 w-10 rounded-full" /> : <Image src={artist?.profilePicture || `https://placehold.co/40x40/1e293b/94a3b8?text=Z`} alt="User Avatar" width={40} height={40} className="rounded-full"/>}
        </div>
    </header>
);

const KeyMetrics = ({ artist, loading }: { artist: Artist | undefined, loading: boolean }) => {
    const formatNumber = (num: number = 0) => num >= 1000 ? `${(num / 1000).toFixed(1)}K` : num;
    const formatCurrency = (num: number = 0) => `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const metrics = [
        { label: 'Total Streams', value: loading ? '...' : formatNumber(artist?.totalStreams), id: 'total-streams' },
        { label: 'Monthly Listeners', value: loading ? '...' : formatNumber(artist?.monthlyListeners), id: 'monthly-listeners' },
        { label: 'Merch Orders', value: loading ? '...' : formatNumber(artist?.totalMerchOrders), id: 'merch-orders' },
        { label: 'IAED Balance', value: loading ? '...' : formatCurrency(artist?.availableBalanceUSD), id: 'iaed-balance' },
    ];

    return (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <h2 className="text-lg font-semibold text-white mb-4">Lifetime Performance</h2>
            <div className="grid grid-cols-2 gap-4">
                {metrics.map(metric => (
                    <div key={metric.id} className="bg-slate-900 p-4 rounded-lg">
                        <p className="text-sm text-cyan-400 font-medium">{metric.label}</p>
                        <p id={metric.id} className="text-2xl font-bold text-white">{metric.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ActiveMissions = ({ missions, loading }: { missions: Mission[] | undefined, loading: boolean }) => {
    const missionIcons: { [key: string]: React.ElementType } = { success: CheckCircle, 'in-progress': Zap, pending: Search, default: Briefcase };
    const missionColors: { [key: string]: string } = { success: 'green', 'in-progress': 'blue', pending: 'yellow', default: 'slate' };
    
    const getStatus = (title: string): 'success' | 'in-progress' | 'pending' => {
        if (title.toLowerCase().includes('synergy')) return 'in-progress';
        if (title.toLowerCase().includes('generated')) return 'success';
        if (title.toLowerCase().includes('pioneer')) return 'pending';
        return 'pending';
    };

    return (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <h2 className="text-lg font-semibold text-white mb-4">Active Missions</h2>
            <div className="space-y-4">
                {loading && [...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                {!loading && missions?.map((mission, i) => {
                    const statusKey = getStatus(mission.title);
                    const Icon = missionIcons[statusKey] || missionIcons.default;
                    const color = missionColors[statusKey] || 'slate';
                    return (
                        <div key={i} className="flex items-center space-x-3">
                            <div className={`bg-${color}-500/20 p-2 rounded-full`}>
                                <Icon className={`w-5 h-5 text-${color}-400 ${statusKey === 'in-progress' ? 'animate-pulse' : ''}`} />
                            </div>
                            <div>
                                <p className="font-semibold text-white">{mission.title}</p>
                                <p className="text-sm text-slate-400">{mission.description}</p>
                            </div>
                        </div>
                    );
                })}
                {!loading && (!missions || missions.length === 0) && (
                    <p className="text-sm text-slate-500">No active missions.</p>
                )}
            </div>
        </div>
    );
};

const GreshamProtocolStatus = () => (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-cyan-400 mb-4 flex items-center">
            <BrainCircuit className="w-5 h-5 mr-2" />
            Gresham Protocol Status
        </h2>
        <div className="space-y-3">
            <div>
                <p className="text-sm font-semibold text-white flex items-center gap-2"><CheckCircle className="text-green-400 w-4 h-4"/>Critical Milestone:</p>
                <p className="text-xs text-slate-400 pl-6">{protocolMemory.criticalMilestone}</p>
            </div>
            <div>
                <p className="text-sm font-semibold text-white flex items-center gap-2"><Briefcase className="text-blue-400 w-4 h-4"/>Financial Integrity:</p>
                <p className="text-xs text-slate-400 pl-6">{protocolMemory.financialStatus}</p>
            </div>
            <div>
                <p className="text-sm font-semibold text-white flex items-center gap-2"><AlertTriangle className="text-yellow-400 w-4 h-4"/>Next Decision Point:</p>
                <p className="text-xs text-slate-400 pl-6">{protocolMemory.strategicDilemma}</p>
            </div>
        </div>
        <p className="text-xs text-slate-500 mt-4">This memory is synchronized across all core systems.</p>
    </div>
);

const StreamChart = () => (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-4">Stream Performance (Last 30 Days)</h2>
        <div className="h-[350px]">
            <ChartContainer config={chartConfig} className="h-full w-full">
                <AreaChart data={streamHistory} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="fillStreams" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="rgba(6, 182, 212, 0.5)" />
                            <stop offset="95%" stopColor="rgba(6, 182, 212, 0)" />
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="rgba(255, 255, 255, 0.1)" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} tick={{ fill: '#94a3b8' }} tickFormatter={(value) => value.slice(0, 3)} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8' }} tickFormatter={(value) => typeof value === 'number' ? `${value/1000}k` : value} />
                    <ChartTooltip cursor={true} content={<ChartTooltipContent indicator="line" labelClassName="text-white" className="bg-slate-800 border-slate-700" />} />
                    <Area dataKey="streams" type="natural" fill="url(#fillStreams)" stroke="#06b6d4" stackId="a" />
                </AreaChart>
            </ChartContainer>
        </div>
    </div>
);

const RecentActivity = () => (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Platform Activity</h2>
        <ul className="space-y-3 text-sm">
            {activityLog.map((item, i) => (
                <li key={i} className="flex items-start space-x-3">
                    <span className="font-mono text-xs text-slate-500 pt-0.5">{item.time}</span>
                    <p><span className={`font-semibold ${item.color}`}>{item.text.split(':')[0]}:</span>{item.text.substring(item.text.indexOf(':') + 1)}</p>
                </li>
            ))}
        </ul>
    </div>
);

// --- Main Page Component ---
export default function GreshamDashboardPage() {
    const { user, loading: authLoading } = useAuth();
    
    const artistRef = user && db ? doc(db, 'artists', user.uid) : null;
    const [artistDoc, artistLoading] = useDocument(artistRef);
    const artistData = artistDoc?.data() as Artist | undefined;
    
    const missionsQuery = user && db ? query(
        collection(db, "missions"),
        where("artistId", "==", user.uid),
        orderBy("timestamp", "desc"),
        limit(3)
    ) : null;
    const [missionsSnapshot, missionsLoading] = useCollection(missionsQuery);
    const missions = missionsSnapshot?.docs.map(doc => doc.data() as Mission);

    const isLoading = authLoading || artistLoading || missionsLoading;

    return (
        <div className="-m-4 md:-m-8 p-4 md:p-8 bg-slate-900 text-slate-400 min-h-screen font-sans">
             <div className="container mx-auto">
                <Header artist={artistData} loading={isLoading} />
                <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <KeyMetrics artist={artistData} loading={isLoading} />
                        <ActiveMissions missions={missions} loading={isLoading} />
                    </div>
                    <div className="lg:col-span-2 space-y-6">
                        <GreshamProtocolStatus />
                        <StreamChart />
                        <RecentActivity />
                    </div>
                </main>
             </div>
        </div>
    );
}

    