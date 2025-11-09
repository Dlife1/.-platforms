
import { SrmImporter } from "./srm-importer";

export default function RoyaltiesPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Royalty & Revenue Management</h2>
                <p className="text-muted-foreground">
                    Import Sales and Usage Reports (SRM) from DSPs to process royalties and update artist balances.
                </p>
            </div>
            <SrmImporter />
        </div>
    );
}
