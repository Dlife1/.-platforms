import { CollaborationForm } from "./collaboration-form";

export default function CollaborationsPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Discover Collaboration Opportunities</h2>
                <p className="text-muted-foreground">
                    Analyze musical style, genre, and audience to find synergistic partnerships.
                </p>
            </div>
            <CollaborationForm />
        </div>
    );
}
