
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
import { Input } from '@/components/ui/input';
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
  amount: z.coerce.number().positive('Amount must be positive').optional(),
  method: z.string().min(1, 'Please select a payment method'),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
}).refine(data => {
    if (data.method === 'check-by-mail') {
        return !!data.address && !!data.city && !!data.state && !!data.zip;
    }
    return true;
}, {
    message: "A complete address is required for sending a check.",
    path: ['address'],
}).refine(data => {
    if (data.method !== 'cash-app' && data.method !== 'check-by-mail') {
        return data.amount !== undefined;
    }
    return true;
}, {
    message: "Amount is required for this payment method.",
    path: ['amount'],
});

const paymentMethodNames: { [key: string]: string } = {
    'paypal': 'PayPal',
    'bank-transfer': 'Bank Transfer (ACH)',
    'venmo': 'Venmo',
    'cash-app': 'Cash App',
    'check-by-mail': 'Check by Mail',
};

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
      amount: 1000,
      method: 'paypal',
      address: '',
      city: '',
      state: '',
      zip: '',
    },
  });
  
  useEffect(() => {
    if (availableBalance > 0) {
        form.setValue('amount', Math.min(1000, availableBalance));
    }
  }, [availableBalance, form]);

  const selectedMethod = form.watch('method');

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (selectedMethod === 'cash-app') {
        setIsModalOpen(true);
        return;
    }

    setLoading(true);

    if (values.amount && values.amount > availableBalance) {
        form.setError('amount', {
            type: 'manual',
            message: 'Amount exceeds available balance.',
        });
        setLoading(false);
        return;
    }

    setTimeout(() => {
        const methodDescription = paymentMethodNames[values.method] || values.method;
        toast({
            title: 'Cash Out Successful!',
            description: `$${values.amount?.toFixed(2)} will be sent via ${methodDescription}.`,
        });
        setLoading(false);
    }, 1500);
  }

  return (
    <>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline">Withdraw Your Earnings</CardTitle>
          <CardDescription asChild>
            <div className="text-sm text-muted-foreground">
                Your current available balance is{' '}
                {artistLoading ? 
                    <Skeleton className="h-5 w-24 inline-block ml-1" /> :
                    <span className="font-bold text-primary">${availableBalance.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                }.
            </div>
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
                            <FormLabel>Payment Method</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a payment method" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="paypal">PayPal</SelectItem>
                                    <SelectItem value="bank-transfer">Bank Transfer (ACH)</SelectItem>
                                    <SelectItem value="venmo">Venmo</SelectItem>
                                    <SelectItem value="cash-app">Cash App</SelectItem>
                                    <SelectItem value="check-by-mail">Check by Mail</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {selectedMethod !== 'cash-app' && (
                    <>
                        <FormField
                            control={form.control}
                            name="amount"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Amount to Withdraw</FormLabel>
                                    <div className="relative">
                                        <Icons.dollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <FormControl>
                                            <Input 
                                                type="number" 
                                                placeholder="0.00" 
                                                {...field} 
                                                onChange={e => field.onChange(parseFloat(e.target.value) || undefined)}
                                                className="pl-8"
                                            />
                                        </FormControl>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {selectedMethod === 'check-by-mail' && (
                            <div className="space-y-4 p-4 border rounded-md animate-in fade-in-50">
                                <FormField control={form.control} name="address" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Street Address</FormLabel>
                                        <FormControl><Input placeholder="123 Main St" {...field} value={field.value ?? ''} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                     <FormField control={form.control} name="city" render={({ field }) => (
                                        <FormItem className="md:col-span-1">
                                            <FormLabel>City</FormLabel>
                                            <FormControl><Input placeholder="Anytown" {...field} value={field.value ?? ''} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                     <FormField control={form.control} name="state" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>State / Province</FormLabel>
                                            <FormControl><Input placeholder="CA" {...field} value={field.value ?? ''} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                     <FormField control={form.control} name="zip" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Zip / Postal Code</FormLabel>
                                            <FormControl><Input placeholder="12345" {...field} value={field.value ?? ''} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                </div>
                            </div>
                        )}
                    </>
                )}
                
                <Button type="submit" disabled={loading || artistLoading} className="w-full">
                    {loading ? 'Processing...' : selectedMethod === 'cash-app' ? 'Initiate Payout' : 'Cash Out'}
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

    
