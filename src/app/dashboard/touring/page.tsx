import { TouringForm } from "./touring-form";

export default function TouringPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Identify Touring Hotspots</h2>
                <p className="text-muted-foreground">
                    Analyze listener and engagement data to find the best cities and venues for your next tour.
                </p>
            </div>
            <TouringForm />
        </div>
    );
}
