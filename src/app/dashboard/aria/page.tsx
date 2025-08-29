import { AriaForm } from "./aria-form";

export default function AriaPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">ARIA AI Companion</h2>
                <p className="text-muted-foreground">
                    Your personal AI music assistant. ARIA learns from your style to offer tailored suggestions and custom soundtracks.
                </p>
            </div>
            <AriaForm />
        </div>
    );
}
