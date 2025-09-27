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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Icons } from '@/components/icons';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from '@/components/ui/skeleton';

const playlistData = [
  { name: 'Jan', adds: 12 },
  { name: 'Feb', adds: 19 },
  { name: 'Mar', adds: 3 },
  { name: 'Apr', adds: 5 },
  { name: 'May', adds: 2 },
  { name: 'Jun', adds: 3 },
];

const shazamData = [
  { name: 'Jan', count: 35 },
  { name: 'Feb', count: 42 },
  { name: 'Mar', count: 21 },
  { name: 'Apr', count: 58 },
  { name: 'May', count: 33 },
  { name: 'Jun', count: 45 },
];

const ChartTooltipContent = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-popover p-2 text-sm shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-bold text-foreground">
              {payload[0].value}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [debriefReports, loading, error] = useCollection(
    query(collection(db, 'debrief_reports'), orderBy('debriefTimestamp', 'desc'), limit(1))
  );

  const latestReport = debriefReports?.docs?.[0]?.data();
  const keyMetrics = latestReport?.keyMetrics_Pioneer01;

  const formatCurrency = (value?: number) => {
    if (value === undefined || value === null) return '$0.00';
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };
  
  const formatNumber = (value?: number) => {
    if (value === undefined || value === null) return '0';
    return value.toLocaleString('en-US');
  }

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Choose Your Creator Pathway</CardTitle>
          <CardDescription>
            Select a strategic focus to adapt the platform's AI tools to your goals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup defaultValue="superstar" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { id: 'studio', title: 'Studio Artist', desc: 'Focus on creation and production.' },
              { id: 'performer', title: 'Live Performer', desc: 'Amplify your stage presence.' },
              { id: 'builder', title: 'Community Builder', desc: 'Grow and engage your fanbase.' },
              { id: 'superstar', title: 'Superstar', desc: 'Maximize reach and impact.' },
            ].map((path) => (
              <Label
                key={path.id}
                htmlFor={path.id}
                className="flex flex-col items-start space-y-2 rounded-md border border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
              >
                <RadioGroupItem value={path.id} id={path.id} className="sr-only" />
                <span className="font-semibold text-lg">{path.title}</span>
                <span className="text-sm text-muted-foreground">{path.desc}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instant Earnings</CardTitle>
            <Icons.dollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">{formatCurrency(keyMetrics?.combinedRevenueUSD)}</div> }
            {loading ? <Skeleton className="h-4 w-1/2 mt-2" /> : <p className="text-xs text-muted-foreground">+20.1% from last month</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Listeners</CardTitle>
            <Icons.users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">{formatNumber(keyMetrics?.monthlyListeners)}</div> }
            {loading ? <Skeleton className="h-4 w-1/2 mt-2" /> : <p className="text-xs text-muted-foreground">+180.1% from last month</p>}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Playlist Adds (6 Months)</CardTitle>
            <Icons.music className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="h-24">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={playlistData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltipContent />} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Bar dataKey="adds" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="font-headline">Live Listener Map</CardTitle>
            <CardDescription>See where your music is trending in real-time.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-video w-full overflow-hidden rounded-lg border">
              <Image
                src="https://picsum.photos/seed/map/1200/600"
                alt="Live listener map"
                width={1200}
                height={600}
                data-ai-hint="world map data visualization"
                className="object-cover"
              />
            </div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-headline">Shazam Data (6 Months)</CardTitle>
            <CardDescription>Track your song discoveries across the globe.</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shazamData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <Tooltip content={<ChartTooltipContent />} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
