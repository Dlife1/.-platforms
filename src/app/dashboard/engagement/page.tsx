import { EngagementForm } from "./engagement-form";

export default function EngagementPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Optimize Fan Engagement Strategy</h2>
                <p className="text-muted-foreground">
                    Generate a tailored strategy with content pillars and creative prompts for your social media.
                </p>
            </div>
            <EngagementForm />
        </div>
    );
}
