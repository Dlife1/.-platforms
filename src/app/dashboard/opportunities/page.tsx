import { OpportunityForm } from "./opportunity-form";

export default function OpportunitiesPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">AI-Driven Opportunity Analysis</h2>
                <p className="text-muted-foreground">
                    Scan the digital landscape to identify strategic opportunities like playlist placements and audience blind spots.
                </p>
            </div>
            <OpportunityForm />
        </div>
    );
}
