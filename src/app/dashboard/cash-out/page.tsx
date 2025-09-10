import { CashOutForm } from "./cash-out-form";

export default function CashOutPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Manage Your Earnings</h2>
                <p className="text-muted-foreground">
                    Securely withdraw your available balance to your preferred payment method.
                </p>
            </div>
            <CashOutForm />
        </div>
    );
}
