
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, TrendingUp, DollarSign, Users, CheckCircle } from 'lucide-react';

// Mock data derived directly from the 'royalty_calculator.py' output
const MOCK_ROYALTY_RESULTS = [
    { 
        isrc: 'US-XYZ-25-00001', 
        full_name: 'ZacDWatts', 
        payout_role: 'MainArtist', 
        share_percentage: 0.70, 
        total_net_revenue: 100.00, 
        calculated_payout: 70.0000, 
        payout_method: 'Wallet' 
    },
    { 
        isrc: 'US-XYZ-25-00001', 
        full_name: 'LinkZ Platform Label', 
        payout_role: 'Label', 
        share_percentage: 0.20, 
        total_net_revenue: 100.00, 
        calculated_payout: 20.0000, 
        payout_method: 'Wire' 
    },
    { 
        isrc: 'US-XYZ-25-00001', 
        full_name: 'Beat Maker B', 
        payout_role: 'Producer', 
        share_percentage: 0.10, 
        total_net_revenue: 100.00, 
        calculated_payout: 10.0000, 
        payout_method: 'PayPal' 
    },
];

// Helper to format currency
const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
}).format(amount);

// Simulate fetching and processing data
const useRoyaltyData = (artistName: string) => {
    const [data, setData] = useState<any[] | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        // Simulate network delay and filtering for the current artist
        setTimeout(() => {
            const artistData = MOCK_ROYALTY_RESULTS.filter(r => r.full_name === artistName);
            setData(artistData);
            setLoading(false);
        }, 1500);
    }, [artistName]);

    return { data, loading };
};

const PayoutSummaryCard = ({ icon: Icon, title, value, detail }: { icon: React.ElementType, title: string, value: string, detail: string}) => (
    <div className="bg-card p-4 rounded-xl shadow-lg flex flex-col justify-between h-32 border-b-4 border-primary">
        <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-muted-foreground">{title}</p>
            <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className="mt-2">
            <p className="text-3xl font-extrabold text-foreground">{value}</p>
            {detail && <p className="text-xs text-muted-foreground mt-1">{detail}</p>}
        </div>
    </div>
);


export default function RoyaltyStatementPage() {
    const currentArtist = "ZacDWatts"; // The authenticated user (you)
    const { data, loading } = useRoyaltyData(currentArtist);

    const totals = useMemo(() => {
        if (!data || data.length === 0) return { totalPayout: 0, totalRevenue: 0 };
        
        const totalPayout = data.reduce((sum, item) => sum + item.calculated_payout, 0);
        
        const uniqueIsrcs = [...new Set(data.map(item => item.isrc))];
        let totalRevenue = 0;
        
        uniqueIsrcs.forEach(isrc => {
            const fullRevenueItem = MOCK_ROYALTY_RESULTS.find(item => item.isrc === isrc);
            if (fullRevenueItem) {
                totalRevenue += fullRevenueItem.total_net_revenue;
            }
        });

        return { totalPayout, totalRevenue };
    }, [data]);


    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center p-4">
                <div className="text-primary flex flex-col items-center">
                    <RefreshCw className="w-8 h-8 animate-spin" />
                    <p className="mt-3 text-lg font-medium">Crunching SRM Reports...</p>
                    <p className="text-sm text-muted-foreground">Connecting RDR splits to revenue...</p>
                </div>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="min-h-[60vh] p-6 text-center">
                <p className="text-lg font-medium text-muted-foreground">No royalty data found for {currentArtist} this period.</p>
            </div>
        );
    }

    const { totalPayout, totalRevenue } = totals;

    return (
        <div className="font-sans antialiased max-w-4xl mx-auto">
            
            <header className="mb-8 border-b pb-4">
                <h1 className="text-3xl font-extrabold text-foreground">
                    <span className="text-primary">LinkZ</span> Royalty Dashboard
                </h1>
                <p className="text-md text-muted-foreground mt-1">
                    Welcome back, {currentArtist}. November 2025 Payout Statement.
                </p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <PayoutSummaryCard 
                    icon={DollarSign}
                    title="Estimated Payout"
                    value={formatCurrency(totalPayout)}
                    detail={`Paid via ${data[0].payout_method}`}
                />
                <PayoutSummaryCard 
                    icon={TrendingUp}
                    title="Gross Revenue Tracked"
                    value={formatCurrency(totalRevenue)}
                    detail="Total revenue generated by your tracks."
                />
            </div>
            
            <div className="bg-card rounded-xl shadow-2xl overflow-hidden ring-1 ring-border">
                <div className="p-4 bg-primary/10 border-b border-primary/20">
                    <h2 className="text-xl font-bold text-primary">Track-Level Payout Details</h2>
                    <p className="text-sm text-primary/80">Derived from SRM Usage Reports and RDR Splits.</p>
                </div>
                
                <div className="p-4 border-b bg-muted/50">
                    <h3 className="text-lg font-semibold text-foreground">
                        {data.length} Entry for ISRC: <code className="text-sm font-mono bg-yellow-400/20 p-1 rounded text-yellow-300">{data[0].isrc}</code>
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">Your share is calculated from the total net revenue of {formatCurrency(data[0].total_net_revenue)}.</p>
                </div>

                <div className="divide-y divide-border">
                    {MOCK_ROYALTY_RESULTS.map((item, index) => (
                        <div key={index} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4">
                            <div className="flex items-center mb-2 sm:mb-0">
                                <Users className={`w-5 h-5 mr-3 ${item.full_name === currentArtist ? 'text-primary' : 'text-muted-foreground'}`} />
                                <div>
                                    <p className="font-semibold text-foreground">{item.full_name}</p>
                                    <p className="text-xs text-muted-foreground">{item.payout_role}</p>
                                </div>
                            </div>
                            
                            <div className="text-right">
                                <p className={`text-lg font-bold ${item.full_name === currentArtist ? 'text-green-400' : 'text-foreground'}`}>
                                    {formatCurrency(item.calculated_payout)}
                                </p>
                                <p className="text-xs font-medium text-muted-foreground">
                                    {(item.share_percentage * 100).toFixed(0)}% Share
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <footer className="mt-8 p-4 bg-primary/10 border border-primary/20 rounded-xl text-center">
                <CheckCircle className="w-5 h-5 inline text-primary mr-2" />
                <span className="text-sm font-medium text-primary/90">
                    Payout scheduled for processing. Your system, powered by high-quality DDEX data, ensures all splits are executed automatically via the Collaborator Contract model.
                </span>
            </footer>
        </div>
    );
};
