import { ConnectionsManager } from "./connections-manager";

export default function ConnectionsPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-headline font-bold tracking-tight">Manage Your Connections</h2>
                <p className="text-muted-foreground">
                    Connect your accounts from various music services to sync your data and unlock deeper insights.
                </p>
            </div>
            <ConnectionsManager />
        </div>
    );
}
