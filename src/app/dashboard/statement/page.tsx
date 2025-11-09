'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, DollarSign, Users, CheckCircle, AlertTriangle, MessageSquare, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Icons } from '@/components/icons';


// --- MOCK DATA ---
const MOCK_ROYALTY_RESULTS = [
    { 
        isrc: 'US-XYZ-25-00001', 
        track_title: 'Acrobat Anthems',
        full_name: 'ZacDWatts', 
        payout_role: 'MainArtist', 
        share_percentage: 0.70, 
        calculated_payout: 70.00, 
        share_assignment_id: 101,
    },
    { 
        isrc: 'US-XYZ-25-00001', 
        track_title: 'Acrobat Anthems',
        full_name: 'LinkZ Platform Label', 
        payout_role: 'Label', 
        share_percentage: 0.20, 
        calculated_payout: 20.00, 
        share_assignment_id: 102,
    },
    { 
        isrc: 'US-XYZ-25-00001', 
        track_title: 'Acrobat Anthems',
        full_name: 'Beat Maker B', 
        payout_role: 'Producer', 
        share_percentage: 0.10, 
        calculated_payout: 10.00, 
        share_assignment_id: 103, 
    },
];

const MOCK_FETCH_APPROVAL_STATUS = (shareId: number) => {
    return new Promise<{status: string, share_assignment_id: number, contributor_name: string}>(resolve => setTimeout(() => {
        resolve({
            status: 'PENDING',
            share_assignment_id: shareId,
            contributor_name: 'Beat Maker B',
        });
    }, 500));
};

const formatCurrency = (amount: number) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
}).format(amount);


const SplitApprovalCard = ({ shareData }: { shareData: any }) => {
    const [approvalState, setApprovalState] = useState('PENDING'); // PENDING, APPROVED, DISPUTED
    const [disputeModalOpen, setDisputeModalOpen] = useState(false);
    const [disputeReason, setDisputeReason] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        MOCK_FETCH_APPROVAL_STATUS(shareData.share_assignment_id).then(result => {
            setApprovalState(result.status);
        });
    }, [shareData.share_assignment_id]);

    const handleAction = async (action: string) => {
        setIsProcessing(true);
        await new Promise(resolve => setTimeout(resolve, 1000)); 
        
        if (action === 'DISPUTED') {
            console.log(`Dispute submitted for ${shareData.full_name}: ${disputeReason}`);
        }

        setApprovalState(action);
        setDisputeModalOpen(false);
        setIsProcessing(false);
    };

    const StatusBadge = ({ status }: { status: string }) => {
        switch (status) {
            case 'APPROVED':
                return <Badge variant="default" className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-4 h-4 mr-1" /> Approved</Badge>;
            case 'DISPUTED':
                return <Badge variant="destructive"><AlertTriangle className="w-4 h-4 mr-1" /> Disputed</Badge>;
            case 'PENDING':
            default:
                return <Badge variant="secondary"><RefreshCw className="w-4 h-4 mr-1" /> Pending Review</Badge>;
        }
    };

    return (
        <>
            <Card className="border-t-4 border-primary">
                <CardHeader>
                    <CardTitle className="font-headline">My Royalty Share: {shareData.track_title}</CardTitle>
                    <CardDescription>Review this statement to confirm your share (RDR data) matches the revenue (SRM data) before payout.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Calculated Payout</p>
                            <p className="text-4xl font-extrabold text-foreground">{formatCurrency(shareData.calculated_payout)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-lg font-bold text-foreground">{(shareData.share_percentage * 100).toFixed(0)}%</p>
                            <p className="text-sm text-muted-foreground">{shareData.payout_role} Share</p>
                        </div>
                    </div>

                    <div className="mb-4">
                        <p className="font-semibold text-foreground">Current Status:</p>
                        <StatusBadge status={approvalState} />
                    </div>

                    {approvalState === 'PENDING' && (
                        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                            <Button
                                onClick={() => handleAction('APPROVED')}
                                disabled={isProcessing}
                                className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                                {isProcessing ? 'Processing...' : 'Approve Split'}
                            </Button>
                            <Button
                                onClick={() => setDisputeModalOpen(true)}
                                disabled={isProcessing}
                                variant="destructive"
                                className="flex-1"
                            >
                                Dispute Split
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={disputeModalOpen} onOpenChange={setDisputeModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center text-destructive"><AlertTriangle className="w-5 h-5 mr-2" /> Submit Dispute</DialogTitle>
                        <DialogDescription>
                            Please detail why you are disputing the 10% share. This will pause payment until resolved.
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        placeholder="Reason for dispute (e.g., 'I was promised 15% in the initial agreement.')"
                        value={disputeReason}
                        onChange={(e) => setDisputeReason(e.target.value)}
                        rows={3}
                    />
                    <div className="flex justify-end space-x-2">
                        <Button variant="ghost" onClick={() => setDisputeModalOpen(false)}>Cancel</Button>
                        <Button
                            variant="destructive"
                            onClick={() => handleAction('DISPUTED')}
                            disabled={isProcessing || disputeReason.length < 10}
                        >
                            {isProcessing && <Icons.spinner className="animate-spin mr-2" />}
                            Submit Dispute
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};


export default function CollaboratorReviewPage() {
    const loggedInUser = "Beat Maker B"; 
    const shareToReview = MOCK_ROYALTY_RESULTS.find(r => r.full_name === loggedInUser);

    const trackNetRevenue = useMemo(() => {
        if (!shareToReview) return 0;
        const mainArtistShare = MOCK_ROYALTY_RESULTS.find(r => r.isrc === shareToReview.isrc && r.payout_role === 'MainArtist');
        if (mainArtistShare && mainArtistShare.share_percentage > 0) {
            return mainArtistShare.calculated_payout / mainArtistShare.share_percentage;
        }
        return 0;
    }, [shareToReview]);

    if (!shareToReview) {
        return <div className="p-6 text-center">Error: User '{loggedInUser}' not found in mock royalty data.</div>;
    }

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-2xl font-headline font-bold tracking-tight">
                    Collaborator Share Review
                </h1>
                <p className="text-muted-foreground mt-1">
                    Welcome, {loggedInUser}. You are reviewing the payout for **{shareToReview.track_title}**.
                </p>
            </header>

            <div className="p-4 bg-accent/10 rounded-xl border border-accent/20">
                <p className="text-sm font-medium text-accent-foreground flex items-start">
                    <MessageSquare className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
                    This review is your final step to confirm the **{shareToReview.payout_role}** split ({shareToReview.share_percentage * 100}%) of the total track net revenue of {formatCurrency(trackNetRevenue)}.
                </p>
            </div>

            <div className="max-w-md mx-auto">
                <SplitApprovalCard shareData={shareToReview} />
            </div>

            <footer className="mt-8 text-center text-sm text-muted-foreground">
                DDEX RDR Accountability Layer: Ensures transparent, trustless payments.
            </footer>
        </div>
    );
};
