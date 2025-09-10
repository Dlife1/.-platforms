'use client';

import { useState } from 'react';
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

const formSchema = z.object({
  amount: z.coerce.number().positive('Amount must be positive'),
  method: z.string().min(1, 'Please select a payment method'),
});

const availableBalance = 4231.89;

const paymentMethodNames: { [key: string]: string } = {
    'paypal': 'PayPal',
    'bank-transfer': 'Bank Transfer (ACH)',
    'venmo': 'Venmo',
    'check-by-mail': 'Check by Mail',
};

export function CashOutForm() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 1000,
      method: 'paypal',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    if (values.amount > availableBalance) {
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
            description: `$${values.amount.toFixed(2)} will be sent via ${methodDescription}.`,
        });
        setLoading(false);
    }, 1500);
  }

  return (
    <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline">Withdraw Your Earnings</CardTitle>
          <CardDescription>
            Your current available balance is 
            <span className="font-bold text-primary"> ${availableBalance.toFixed(2)}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                                        onChange={e => field.onChange(parseFloat(e.target.value))}
                                        className="pl-8"
                                    />
                                </FormControl>
                            </div>
                            <FormMessage />
                        </FormItem>
                    )}
                />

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
                                    <SelectItem value="check-by-mail">Check by Mail</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                <Button type="submit" disabled={loading} className="w-full">
                    {loading ? 'Processing...' : 'Cash Out'}
                    <Icons.cashOut className="ml-2 h-4 w-4" />
                </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
  );
}
