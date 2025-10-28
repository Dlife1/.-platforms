import { DreamTrackForm } from "./dreamtrack-form";
import { Film } from "lucide-react";

export default function DreamTrackPage() {
    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                   <Film className="h-8 w-8 text-primary" />
                </div>
                <div>
                    <h2 className="text-2xl font-headline font-bold tracking-tight">DreamTrack Video Studio</h2>
                    <p className="text-muted-foreground">
                       Create stunning, short promotional videos from text or images using generative AI.
                    </p>
                </div>
            </div>
            <DreamTrackForm />
        </div>
    );
}
