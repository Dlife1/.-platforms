
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Save, Users, Zap, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/components/firebase-provider';
import { db } from '@/lib/firebase-client';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';


const RdrSplitManager = () => {
    const MOCK_ISRC = 'US-XYZ-25-00001';
    const MOCK_TRACK_TITLE = 'Acrobat Anthems';

    const { user, loading } = useAuth();
    const [splits, setSplits] = useState<any[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isFetchingSplits, setIsFetchingSplits] = useState(true);
    const { toast } = useToast();

    // Data Fetching (Real-time Splits)
    useEffect(() => {
        if (!user || !db) {
            if (!loading) setIsFetchingSplits(false);
            return;
        }

        setIsFetchingSplits(true);
        const docRef = doc(db, `track_splits`, MOCK_ISRC);

        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                const splitsWithIds = (data.collaboratorSplits || []).map((s: any) => ({ ...s, id: crypto.randomUUID() }));
                setSplits(splitsWithIds);
            } else {
                setSplits([
                    { id: crypto.randomUUID(), name: 'ZacDWatts (Main Artist)', role: 'MainArtist', share: 70 },
                    { id: crypto.randomUUID(), name: 'LinkZ Platform (Label)', role: 'Label', share: 30 },
                ]);
            }
            setIsFetchingSplits(false);
        }, (err) => {
            console.error("Firestore snapshot error:", err);
            toast({ variant: 'destructive', title: 'Error Loading Splits', description: 'Failed to load splits data in real-time.' });
            setIsFetchingSplits(false);
        });

        return () => unsubscribe();
    }, [user, loading, toast]);

    const totalShare = useMemo(() => 
        splits.reduce((sum, split) => sum + (Number(split.share) || 0), 0), 
    [splits]);

    const isTotalValid = totalShare === 100;

    const handleShareChange = (id: string, newShare: string) => {
        const shareValue = parseInt(newShare, 10);
        setSplits(prev => 
            prev.map(split => 
                split.id === id ? { ...split, share: isNaN(shareValue) ? '' : shareValue } : split
            )
        );
    };

    const handleAddCollaborator = () => {
        const remaining = 100 - totalShare;
        setSplits(prev => [
            ...prev,
            { id: crypto.randomUUID(), name: '', role: 'Collaborator', share: remaining > 0 ? remaining : 0 }
        ]);
    };

    const handleRemoveCollaborator = (id: string) => {
        setSplits(prev => prev.filter(split => split.id !== id));
    };

    const handleSaveSplits = async () => {
        if (!db || !user) {
            toast({ variant: 'destructive', title: 'Save Failed', description: 'Database connection failed. Cannot save.' });
            return;
        }
        if (!isTotalValid) {
            toast({ variant: 'destructive', title: 'Invalid Split', description: 'Total shares must equal 100% before saving.' });
            return;
        }

        setIsSaving(true);
        try {
            const docRef = doc(db, "track_splits", MOCK_ISRC);
            await setDoc(docRef, {
                isrc: MOCK_ISRC,
                trackTitle: MOCK_TRACK_TITLE,
                collaboratorSplits: splits.map(({ id, ...rest }) => rest), // Remove client-side ID before saving
                updatedAt: new Date().toISOString()
            }, { merge: true });
            toast({ title: 'Splits Saved!', description: 'Royalty shares have been updated successfully.' });
        } catch (e: any) {
            console.error("Save error:", e);
            toast({ variant: 'destructive', title: 'Save Error', description: 'Failed to save splits. Check console for details.' });
        } finally {
            setIsSaving(false);
        }
    };

    if (loading || isFetchingSplits) {
        return (
            <div className="flex items-center justify-center p-4">
                <div className="text-primary flex flex-col items-center">
                    <Icons.spinner className="w-8 h-8 animate-spin" />
                    <p className="mt-3 text-lg font-medium">Initializing RDR Manager...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-headline font-bold tracking-tight flex items-center">
                        <Zap className="w-6 h-6 mr-2 text-primary" /> RDR Split Manager
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Define the immutable rights shares for track **"{MOCK_TRACK_TITLE}"** (ISRC: {MOCK_ISRC}).
                    </p>
                </div>
            </header>

            <Card className={`border-t-4 ${isTotalValid ? 'border-green-500' : 'border-destructive'}`}>
                <CardContent className="p-6 flex justify-between items-center">
                    <div>
                        <p className="text-sm font-semibold text-muted-foreground">Total Share Assigned:</p>
                        <p className={`text-4xl font-bold ${isTotalValid ? 'text-green-400' : 'text-destructive'}`}>{totalShare}%</p>
                    </div>
                    <div className="text-right">
                        {isTotalValid ? (
                            <p className="flex items-center text-green-400 font-semibold"><CheckCircle className="w-5 h-5 mr-1" /> Ready for Payout</p>
                        ) : (
                            <p className="flex items-center text-destructive font-semibold"><AlertTriangle className="w-5 h-5 mr-1" /> Remaining: {100 - totalShare}%</p>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-primary">Collaborator Assignments</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {splits.map((split) => (
                        <div key={split.id} className="p-4 bg-muted rounded-lg flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-4">
                            <div className="flex-1 w-full sm:w-auto space-y-2">
                                <Input
                                    type="text"
                                    value={split.name}
                                    onChange={(e) => setSplits(prev => prev.map(s => s.id === split.id ? { ...s, name: e.target.value } : s))}
                                    placeholder="Collaborator Name"
                                />
                                <Input
                                    type="text"
                                    value={split.role}
                                    onChange={(e) => setSplits(prev => prev.map(s => s.id === split.id ? { ...s, role: e.target.value } : s))}
                                    placeholder="Role (e.g., Producer)"
                                    className="text-xs text-muted-foreground"
                                />
                            </div>
                            <div className="w-full sm:w-32 flex items-center space-x-2">
                                <Input
                                    type="number"
                                    value={split.share}
                                    onChange={(e) => handleShareChange(split.id, e.target.value)}
                                    min="0"
                                    max="100"
                                    className="w-24 text-center border-primary font-bold text-lg"
                                />
                                <span className="text-xl font-bold text-muted-foreground">%</span>
                            </div>
                            <Button
                                onClick={() => handleRemoveCollaborator(split.id)}
                                disabled={splits.length <= 1}
                                variant="ghost"
                                size="icon"
                                title="Remove Collaborator"
                            >
                                <Trash2 className="w-5 h-5 text-destructive" />
                            </Button>
                        </div>
                    ))}
                    <div className="pt-4 flex justify-between">
                         <Button
                            onClick={handleAddCollaborator}
                            variant="outline"
                        >
                            <Plus className="w-4 h-4 mr-2" /> Add Collaborator
                        </Button>
                        <Button
                            onClick={handleSaveSplits}
                            disabled={!isTotalValid || isSaving}
                            size="lg"
                        >
                            {isSaving ? (
                                <Icons.spinner className="w-5 h-5 mr-2 animate-spin" />
                            ) : (
                                <Save className="w-5 h-5 mr-2" />
                            )}
                            {isSaving ? 'Saving...' : 'Save 100% Split'}
                        </Button>
                    </div>
                </CardContent>
            </Card>
            <footer className="mt-8 text-center text-xs text-muted-foreground">
                Current User ID: {user?.uid}<br/>
                DDEX RDR Equivalent Data Entry (Private Path: track_splits/{MOCK_ISRC})
            </footer>
        </div>
    );
};


export default function StatementPage() {
    const { user, loading } = useAuth();
    
    // This page requires an authenticated user.
    // Show a loading spinner while auth state is being determined.
    if (loading || !user) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Icons.spinner className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    return <RdrSplitManager />;
}
