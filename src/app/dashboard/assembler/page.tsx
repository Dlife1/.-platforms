import { AlbumAssembler } from "./album-assembler";

export default function AlbumAssemblerPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">ARIA Album Assembler</h2>
                <p className="text-muted-foreground">
                    Upload your tracks and let ARIA craft the perfect album experience.
                </p>
            </div>
            <AlbumAssembler />
        </div>
    );
}
