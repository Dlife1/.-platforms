
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';

const payoutSchema = z.object({
  recipient: z.string().min(2, 'A valid $Cashtag is required.').startsWith('$', 'Cashtag must start with $'),
  amount: z.coerce.number().positive('Amount must be greater than 0.'),
  memo: z.string().optional(),
});

type PayoutDetails = z.infer<typeof payoutSchema> & { newBalance?: number, intentMandateId?: string };

// --- API Simulation ---
const api = {
    fetchBalance: async () => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return 2155.40;
    },
    initiatePayout: async (recipient: string, amount: number, availableBalance: number) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (amount > availableBalance) {
            throw new Error('Insufficient funds.');
        }
        return {
            recipient,
            amount: parseFloat(amount.toString()).toFixed(2),
            newBalance: (availableBalance - amount).toFixed(2),
            intentMandateId: `intent_${Date.now()}`
        };
    },
    executePayout: async (intentData: any) => {
        await new Promise(resolve => setTimeout(resolve, 2000));
        return {
            transactionId: `txn_live_ap2_${Date.now()}`,
            intentMandateId: intentData.intentMandateId,
            cartMandateId: `cart_${Date.now()}`
        };
    }
};

export function CashAppPayoutModal({ isOpen, onOpenChange, availableBalance: initialBalance }: { isOpen: boolean, onOpenChange: (open: boolean) => void, availableBalance: number }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<any>({});
  const [availableBalance, setAvailableBalance] = useState(initialBalance);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof payoutSchema>>({
    resolver: zodResolver(payoutSchema),
    defaultValues: { recipient: '$', amount: 100, memo: '' },
  });
  
  useEffect(() => {
    setAvailableBalance(initialBalance);
  }, [initialBalance, isOpen]);
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset();
      setStep(1);
      setPaymentDetails({});
    }
    onOpenChange(open);
  }

  const formatCurrency = (value: number | string) => `$${parseFloat(String(value)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  async function onReview(values: z.infer<typeof payoutSchema>) {
    setLoading(true);
    try {
        const details = await api.initiatePayout(values.recipient, values.amount, availableBalance);
        setPaymentDetails(details);
        setStep(2);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setLoading(false);
    }
  }
  
  async function onApproveIntent() {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    setStep(3);
    setLoading(false);
  }

  async function onConfirmSend() {
    setLoading(true);
    try {
        const receipt = await api.executePayout(paymentDetails);
        setPaymentDetails(prev => ({...prev, ...receipt}));
        setStep(4);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Transaction Failed', description: 'Please try again.' });
        setStep(1);
    } finally {
        setLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0" onPointerDownOutside={(e) => e.preventDefault()}>
        <div className="relative">
          <DialogHeader className="p-6 pb-4">
            <DialogTitle className="font-semibold text-xl">IAED Payout Portal</DialogTitle>
          </DialogHeader>
          
          <div className="px-6 pb-6">
            {step === 1 && (
              <div className="animate-in fade-in-50">
                <h3 className="text-3xl font-bold text-foreground mb-2">{formatCurrency(availableBalance)}</h3>
                <p className="text-sm font-medium text-muted-foreground mb-8">Available Balance</p>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onReview)} className="space-y-4">
                    <FormField control={form.control} name="recipient" render={({ field }) => (
                      <FormItem><FormLabel>Recipient's $Cashtag</FormLabel><FormControl><Input placeholder="$example" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="amount" render={({ field }) => (
                      <FormItem><FormLabel>Amount (USD)</FormLabel><FormControl><Input type="number" placeholder="0.00" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="memo" render={({ field }) => (
                      <FormItem><FormLabel>Memo (Optional)</FormLabel><FormControl><Textarea rows={2} placeholder="Note for the recipient" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" className="w-full !mt-6">Review Payment</Button>
                  </form>
                </Form>
              </div>
            )}
            
            {step === 2 && (
              <div className="animate-in fade-in-50">
                 <div className="text-center p-4 bg-primary/10 rounded-xl mb-6">
                    <p className="text-sm font-medium text-primary">You are about to send</p>
                    <p className="text-4xl font-extrabold text-primary">{formatCurrency(paymentDetails.amount)}</p>
                    <p className="text-xl font-semibold text-primary">{`to ${paymentDetails.recipient}`}</p>
                </div>
                <div className="bg-muted p-4 rounded-xl mb-6">
                    <p className="text-sm font-medium text-muted-foreground">New Balance After Send:</p>
                    <p className="text-2xl font-bold text-foreground">{formatCurrency(paymentDetails.newBalance)}</p>
                </div>
                <Button onClick={onApproveIntent} className="w-full">Approve Intent</Button>
              </div>
            )}

            {step === 3 && (
              <div className="animate-in fade-in-50">
                <div className="text-center p-4 bg-destructive/10 rounded-xl mb-6">
                    <p className="text-sm font-semibold text-destructive">FINAL VERIFICATION REQUIRED</p>
                    <h3 className="text-3xl font-bold text-destructive">EXECUTE: Send {formatCurrency(paymentDetails.amount)} to {paymentDetails.recipient}?</h3>
                </div>
                <div className="bg-yellow-400/20 p-4 rounded-xl mb-6">
                    <p className="text-sm font-medium text-yellow-600 dark:text-yellow-300">
                        <span className="font-bold">Security Notice:</span> A 2FA prompt will be sent to your device for final verification.
                    </p>
                </div>
                <Button onClick={onConfirmSend} variant="destructive" className="w-full">Confirm & Send</Button>
              </div>
            )}
            
            {step === 4 && (
              <div className="text-center animate-in fade-in-50">
                 <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-500/10 mb-6">
                    <Icons.check className="h-10 w-10 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Payment Sent!</h3>
                <p className="text-muted-foreground text-sm mb-6">Your transaction is complete.</p>
                <div className="bg-muted p-4 rounded-xl text-left mb-6 space-y-4">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Transaction ID:</p>
                        <p className="text-sm font-mono break-all">{paymentDetails.transactionId}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Mandate IDs:</p>
                        <p className="text-sm font-mono break-all">{paymentDetails.intentMandateId}<br />{paymentDetails.cartMandateId}</p>
                    </div>
                </div>
                <Button onClick={() => handleOpenChange(false)} variant="secondary" className="w-full">Done</Button>
              </div>
            )}
          </div>

          {loading && (
             <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm rounded-lg">
                <Icons.spinner className="animate-spin h-12 w-12 text-primary" />
            </div>
          )}

          <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <Icons.close className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Add spinner and check icons if they don't exist
Icons.spinner = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);
Icons.check = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M20 6 9 17l-5-5"/></svg>
);
