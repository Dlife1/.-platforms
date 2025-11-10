
import { LayoutDashboard, Search, Send, Bot, FileUp, User, DollarSign, Combine, Link as LinkIcon, Rocket, FileJson, Wand, Gem, Heart, Map, Users, Film, Smartphone, Banknote, FileText, LucideIcon } from 'lucide-react';

export interface AITool {
    name: string;
    icon: LucideIcon;
    platform: string;
    href: string;
}

export const allAiTools: AITool[] = [
    { name: 'Dashboard', icon: LayoutDashboard, platform: 'LinKZ', href: '/dashboard' },
    { name: 'Opportunity Analysis', icon: Search, platform: 'LinKZ', href: '/dashboard/opportunities' },
    { name: 'Pitch Automation', icon: Send, platform: 'LinKZ', href: '/dashboard/pitch' },
    { name: 'ARIA Companion', icon: Bot, platform: 'LinKZ', href: '/dashboard/aria' },
    { name: 'Album Assembler', icon: Combine, platform: 'LinKZ', href: '/dashboard/assembler' },
    { name: 'Music Upload & Mgmt', icon: FileUp, platform: 'LinKZ', href: '/dashboard/upload' },
    { name: 'Impact Profile', icon: User, platform: 'LinKZ', href: '/dashboard/profile' },
    { name: 'Royalty & Revenue', icon: Banknote, platform: 'LinKZ', href: '/dashboard/royalties' },
    { name: 'Royalty Statement', icon: FileText, platform: 'LinKZ', href: '/dashboard/statement' },
    { name: 'Cash Out', icon: DollarSign, platform: 'LinKZ', href: '/dashboard/cash-out' },
    { name: 'Manage Connections', icon: LinkIcon, platform: 'LinKZ', href: '/dashboard/connections' },
    { name: 'Mission Control', icon: Rocket, platform: 'MCP', href: '/dashboard/mission-control' },
    { name: 'Debrief Importer', icon: FileJson, platform: 'MCP', href: '/dashboard/debrief' },
    { name: 'Catalyst GTM', icon: Wand, platform: 'LinKZ', href: '/dashboard/studio' },
    { name: 'Fan Engagement', icon: Heart, platform: 'LinKZ', href: '/dashboard/engagement' },
    { name: 'Touring Hotspots', icon: Map, platform: 'LinKZ', href: '/dashboard/touring' },
    { name: 'Collaboration Discovery', icon: Users, platform: 'LinKZ', href: '/dashboard/collaborations' },
    { name: 'DreamTrack Video', icon: Film, platform: 'LinKZ', href: '/dashboard/dreamtrack' },
    { name: 'Gemini Extension', icon: Gem, platform: 'LinKZ', href: '/dashboard/gemini-extension' },
    { name: 'Native UI', icon: Smartphone, platform: 'LinKZ', href: '/dashboard/native' },
];
