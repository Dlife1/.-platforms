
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
import { executePayoutAction } from '@/app/actions';
import { useAuth } from '@/components/firebase-provider';


const payoutSchema = z.object({
  recipient: z.string().min(2, 'A valid $Cashtag is required.').startsWith('$', 'Cashtag must start with $'),
  amount: z.coerce.number().positive('Amount must be greater than 0.'),
  memo: z.string().optional(),
});

type PayoutDetails = z.infer<typeof payoutSchema>;

export function CashAppPayoutModal({ isOpen, onOpenChange, availableBalance: initialBalance }: { isOpen: boolean, onOpenChange: (open: boolean) => void, availableBalance: number }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [payoutData, setPayoutData] = useState<any>({});
  const [currentBalance, setCurrentBalance] = useState(initialBalance);
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof payoutSchema>>({
    resolver: zodResolver(payoutSchema),
    defaultValues: { recipient: '$', amount: Math.min(100, initialBalance), memo: '' },
  });
  
  useEffect(() => {
    setCurrentBalance(initialBalance);
    form.setValue('amount', Math.min(100, initialBalance));
  }, [initialBalance, isOpen, form]);
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset();
      setStep(1);
      setPayoutData({});
    }
    onOpenChange(open);
  }

  const formatCurrency = (value: number | string) => `$${parseFloat(String(value)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  async function onReview(values: z.infer<typeof payoutSchema>) {
    if (values.amount > currentBalance) {
        form.setError('amount', { message: 'Amount exceeds available balance.' });
        return;
    }
    setPayoutData({
        ...values,
        newBalance: currentBalance - values.amount,
        intentMandateId: `intent_${Date.now()}`
    });
    setStep(2);
  }
  
  async function onApproveIntent() {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    setStep(3);
    setLoading(false);
  }

  async function onConfirmSend() {
    if (!user) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to make a payout.' });
        return;
    }
    setLoading(true);
    try {
        const cartMandateId = `cart_${Date.now()}`;
        const finalPayoutData = {
            artistId: user.uid,
            recipient: payoutData.recipient,
            amount: payoutData.amount,
            intentMandateId: payoutData.intentMandateId,
            cartMandateId: cartMandateId,
        };

        const result = await executePayoutAction(finalPayoutData);

        if (result.success) {
            setPayoutData(prev => ({...prev, ...result.success, cartMandateId }));
            setCurrentBalance(result.success.newBalance);
            setStep(4);
        } else {
            throw new Error(result.error);
        }
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Transaction Failed', description: error.message || 'Please try again.' });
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
                <h3 className="text-3xl font-bold text-foreground mb-2">{formatCurrency(currentBalance)}</h3>
                <p className="text-sm font-medium text-muted-foreground mb-8">Available Balance</p>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onReview)} className="space-y-4">
                    <FormField control={form.control} name="recipient" render={({ field }) => (
                      <FormItem><FormLabel>Recipient's $Cashtag</FormLabel><FormControl><Input placeholder="$example" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="amount" render={({ field }) => (
                      <FormItem><FormLabel>Amount (USD)</FormLabel><FormControl><Input type="number" step="0.01" placeholder="0.00" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="memo" render={({ field }) => (
                      <FormItem><FormLabel>Memo (Optional)</FormLabel><FormControl><Textarea rows={2} placeholder="Note for the recipient" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" className="w-full !mt-6" disabled={loading}>Review Payment</Button>
                  </form>
                </Form>
              </div>
            )}
            
            {step === 2 && (
              <div className="animate-in fade-in-50">
                 <div className="text-center p-4 bg-primary/10 rounded-xl mb-6">
                    <p className="text-sm font-medium text-primary">You are about to send</p>
                    <p className="text-4xl font-extrabold text-primary">{formatCurrency(payoutData.amount)}</p>
                    <p className="text-xl font-semibold text-primary">{`to ${payoutData.recipient}`}</p>
                </div>
                <div className="bg-muted p-4 rounded-xl mb-6">
                    <p className="text-sm font-medium text-muted-foreground">New Balance After Send:</p>
                    <p className="text-2xl font-bold text-foreground">{formatCurrency(payoutData.newBalance)}</p>
                </div>
                <Button onClick={onApproveIntent} className="w-full" disabled={loading}>Approve Intent</Button>
              </div>
            )}

            {step === 3 && (
              <div className="animate-in fade-in-50">
                <div className="text-center p-4 bg-destructive/10 rounded-xl mb-6">
                    <p className="text-sm font-semibold text-destructive">FINAL VERIFICATION REQUIRED</p>
                    <h3 className="text-3xl font-bold text-destructive">EXECUTE: Send {formatCurrency(payoutData.amount)} to {payoutData.recipient}?</h3>
                </div>
                <div className="bg-yellow-400/20 p-4 rounded-xl mb-6">
                    <p className="text-sm font-medium text-yellow-600 dark:text-yellow-300">
                        <span className="font-bold">Security Notice:</span> A 2FA prompt will be sent to your device for final verification.
                    </p>
                </div>
                <Button onClick={onConfirmSend} variant="destructive" className="w-full" disabled={loading}>Confirm & Send</Button>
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
                        <p className="text-sm font-mono break-all">{payoutData.transactionId}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Mandate IDs:</p>
                        <p className="text-sm font-mono break-all">{payoutData.intentMandateId}<br />{payoutData.cartMandateId}</p>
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
