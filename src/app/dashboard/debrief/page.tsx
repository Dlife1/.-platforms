import { DebriefForm } from "./debrief-form";

export default function DebriefPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Debrief Data Importer</h2>
                <p className="text-muted-foreground">
                    Connect to the backend pipeline by submitting debrief reports in JSON format.
                </p>
            </div>
            <DebriefForm />
        </div>
    );
}
