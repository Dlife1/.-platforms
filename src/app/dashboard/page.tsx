'use client';

import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Icons } from '@/components/icons';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from '@/components/ui/skeleton';
import { Star } from 'lucide-react';
import seedData from '@/lib/placeholder-images.json';


const listenerData = [
    { name: 'Jan', value: 30000 },
    { name: 'Feb', value: 80000 },
    { name: 'Mar', value: 45000 },
    { name: 'Apr', value: 60000 },
    { name: 'May', value: 50000 },
    { name: 'Jun', value: 85000 },
];

const playlistData = [
  { name: 'Jan', value: 40000 },
  { name: 'Feb', value: 30000 },
  { name: 'Mar', value: 50000 },
  { name: 'Apr', value: 45000 },
  { name: 'May', value: 60000 },
  { name: 'Jun', value: 88000 },
];

const shazamData = [
  { name: 'Jan', count: 60 },
  { name: 'Feb', count: 30 },
  { name: 'Mar', count: 40, stars: 3 },
  { name: 'Apr', count: 60 },
  { name: 'May', count: 85, stars: 5 },
  { name: 'Jun', count: 38 },
  { name: 'Jul', count: 88, stars: 4 },
];

const ChartTooltipContent = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border/50 bg-background/90 p-2 text-sm shadow-sm backdrop-blur-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-bold text-foreground">
              {payload[0].value.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const CustomBar = (props: any) => {
  const { x, y, width, height, fill } = props;
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill={fill}
      rx="4"
      ry="4"
    />
  );
};

export default function DashboardPage() {
  const [debriefReports, loading, error] = useCollection(
    query(collection(db, 'debrief_reports'), orderBy('debriefTimestamp', 'desc'), limit(1))
  );

  const latestReport = debriefReports?.docs?.[0]?.data();
  const keyMetrics = latestReport?.keyMetrics_Pioneer01;
  
  const formatNumber = (value?: number) => {
    if (value === undefined || value === null) return '0';
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toLocaleString('en-US');
  }

  const formatCurrency = (value?: number) => {
    if (value === undefined || value === null) return '$0.00';
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  return (
    <div className="flex flex-col gap-8">
      <Card className="bg-card/50 border-primary/20 backdrop-blur-sm glow-border">
        <CardHeader>
          <CardTitle className="font-headline text-primary">Choose Your Creator Pathway</CardTitle>
          <CardDescription>
            Select a strategic focus to adapt the platform's AI tools to your goals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup defaultValue="superstar" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { id: 'studio', title: 'Studio Artist', desc: 'Focus on creation and production.', icon: Icons.studioArtist },
              { id: 'performer', title: 'Live Performer', desc: 'Amplify your stage presence.', icon: Icons.livePerformer },
              { id: 'restor', title: 'Restor', desc: 'Restore and remaster classic tracks with AI.', icon: Icons.restor },
              { id: 'superstar', title: 'Superstar', desc: 'Maximize reach and impact.', icon: null, span: 'col-span-1 sm:col-span-2 lg:col-span-1' },
            ].map((path) => (
              <Label
                key={path.id}
                htmlFor={path.id}
                className={`flex items-center gap-4 rounded-md border border-border/50 bg-card/50 p-4 transition-colors hover:bg-accent/10 [&:has([data-state=checked])]:border-primary/50 [&:has([data-state=checked])]:bg-primary/10 [&:has([data-state=checked])]:glow-sm ${path.span}`}
              >
                <RadioGroupItem value={path.id} id={path.id} className="sr-only" />
                 {path.icon ? <path.icon className="h-10 w-10 shrink-0" /> : <Icons.star className="h-10 w-10 shrink-0 text-primary" />}
                <div className="flex-1">
                    <span className="font-semibold text-lg text-foreground">{path.title}</span>
                    <p className="text-sm text-muted-foreground">{path.desc}</p>
                </div>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card/50 border-primary/20 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Instant Earnings</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            {loading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-3xl font-bold text-primary">{formatCurrency(keyMetrics?.combinedRevenueUSD)}</div>}
            <div className="flex items-center justify-center h-8 w-8 rounded-full bg-yellow-400/80 text-background">
                <Icons.dollarSign className="h-5 w-5"/>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-primary/20 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Global Plays</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-3xl font-bold">{formatNumber(keyMetrics?.totalStreams)}</div> }
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-primary/20 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Fan Engagement</CardTitle>
          </CardHeader>
          <CardContent>
             {loading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-3xl font-bold">{formatNumber(keyMetrics?.totalMerchOrders)}</div>}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
          <Card className="bg-card/50 border-primary/20 backdrop-blur-sm">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Listeners</CardTitle>
                 {loading ? <Skeleton className="h-6 w-1/4" /> : <p className="text-xl font-bold">{formatNumber(keyMetrics?.monthlyListeners)}</p>}
            </CardHeader>
            <CardContent className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={listenerData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Tooltip content={<ChartTooltipContent />} cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '3 3' }} />
                        <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#glow)" />
                    </AreaChart>
                </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-primary/20 backdrop-blur-sm">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">Playlist Adds (4 Months)</CardTitle>
                <p className="text-xl font-bold">58K</p>
            </CardHeader>
            <CardContent className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={playlistData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="glow2" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Tooltip content={<ChartTooltipContent />} cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '3 3' }} />
                        <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#glow2)" />
                    </AreaChart>
                </ResponsiveContainer>
            </CardContent>
          </Card>
      </div>


      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4 bg-card/50 border-primary/20 backdrop-blur-sm glow-border">
          <CardHeader>
            <CardTitle className="font-headline text-primary">Live Listener Map</CardTitle>
            <CardDescription>See where your music is trending in real-time.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-video w-full overflow-hidden rounded-lg border border-primary/20 relative">
              <Image
                src={seedData.images.worldMap}
                alt="Live listener map"
                width={1200}
                height={600}
                data-ai-hint="dark world map data visualization"
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-2xl font-bold text-white/80 tracking-widest">QUANTUM ECHOES</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3 bg-card/50 border-primary/20 backdrop-blur-sm glow-border">
          <CardHeader>
            <CardTitle className="font-headline text-primary">Shazam Data (6 Months)</CardTitle>
            <CardDescription>Track your song discoveries across the globe.</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shazamData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltipContent />} cursor={{ fill: 'hsla(var(--primary), 0.1)' }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" shape={<CustomBar />}>
                    {shazamData.map((entry, index) => (
                        <Label
                            key={`label-${index}`}
                            content={({ x, y, width, value }: any) => (
                                <g>
                                    <text x={x + width / 2} y={y - 10} fill="hsl(var(--foreground))" textAnchor="middle" dominantBaseline="middle" className="text-sm font-bold">
                                       {value}%
                                    </text>
                                    {entry.stars && (
                                        <foreignObject x={x + width/2 - (entry.stars * 12)/2} y={y - 30} width={entry.stars * 12} height={12}>
                                            <div className="flex text-yellow-400">
                                            {Array.from({length: entry.stars}).map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
                                            </div>
                                        </foreignObject>
                                    )}
                                </g>
                            )}
                        />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
