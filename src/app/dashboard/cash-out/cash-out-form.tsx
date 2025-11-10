
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Icons } from '@/components/icons';
import { CashAppPayoutModal } from './cash-app-payout-modal';
import { useAuth } from '@/components/firebase-provider';
import { useDocumentData } from 'react-firebase-hooks/firestore';
import { doc } from 'firebase/firestore';
import { db } from '@/lib/firebase-client';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  method: z.string().min(1, 'Please select a payment method'),
});

export function CashOutForm() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();
  
  const artistDocRef = user && db ? doc(db, 'artists', user.uid) : null;
  const [artistData, artistLoading] = useDocumentData(artistDocRef);

  const availableBalance = artistData?.availableBalanceUSD ?? 0;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      method: 'cash-app',
    },
  });

  const selectedMethod = form.watch('method');

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (selectedMethod === 'cash-app') {
        setIsModalOpen(true);
        return;
    }

    setLoading(true);

    setTimeout(() => {
        toast({
            title: 'Payout Initiated',
            description: `Your payout via ${values.method} is being processed.`,
        });
        setLoading(false);
    }, 1500);
  }

  return (
    <>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline">Withdraw Your Earnings</CardTitle>
          <CardDescription>
            Your current available balance is{' '}
            {artistLoading ? 
                <Skeleton className="h-5 w-24 inline-block ml-1" /> :
                <span className="font-bold text-primary">${availableBalance.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            }.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="method"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Payout Method</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a payment method" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="cash-app">Cash App</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                <Button type="submit" disabled={loading || artistLoading} className="w-full">
                    {loading ? 'Processing...' : 'Initiate Payout'}
                    <Icons.cashOut className="ml-2 h-4 w-4" />
                </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <CashAppPayoutModal isOpen={isModalOpen} onOpenChange={setIsModalOpen} availableBalance={availableBalance} />
    </>
  );
}
