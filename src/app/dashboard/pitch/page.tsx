import { PitchForm } from "./pitch-form";

export default function PitchPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Automated Strategy Execution</h2>
                <p className="text-muted-foreground">
                    Generate data-backed pitches to curators and influencers, ensuring you retain 100% ownership of your rights.
                </p>
            </div>
            <PitchForm />
        </div>
    );
}
