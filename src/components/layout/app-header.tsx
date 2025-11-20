
'use client';

import { usePathname } from 'next/navigation';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';

const pageTitles: { [key: string]: string } = {
  '/dashboard': 'Dashboard',
  '/dashboard/opportunities': 'AI Opportunity Analysis',
  '/dashboard/pitch': 'Automated Pitching',
  '/dashboard/aria': 'ARIA AI Companion',
  '/dashboard/upload': 'Music Management',
  '/dashboard/profile': 'Impact Profile',
  '/dashboard/cash-out': 'Cash Out',
  '/dashboard/debrief': 'Debrief Importer',
  '/dashboard/assembler': 'ARIA Album Assembler',
  '/dashboard/connections': 'Manage Connections',
  '/dashboard/mission-control': 'Mission Control',
  '/dashboard/studio': 'Catalyst GTM',
  '/dashboard/gemini-extension': 'Gemini Extension',
  '/dashboard/engagement': 'Fan Engagement Strategy',
  '/dashboard/touring': 'Touring Hotspots',
  '/dashboard/collaborations': 'Collaboration Discovery',
  '/dashboard/dreamtrack': 'DreamTrack Video Studio',
  '/dashboard/native': 'Native UI',
  '/dashboard/royalties': 'Royalty & Revenue Management',
  '/dashboard/gresham': 'Gresham Protocol Dashboard',
  '/dashboard/statement': 'Royalty Statement & RDR Manager',
  '/dashboard/agent': 'IAED Strategic Agent',
};

export default function AppHeader() {
  const pathname = usePathname();
  const title = pageTitles[pathname] || 'LinkZ';

  // These dashboards have their own headers, so don't render the default one.
  if (pathname === '/dashboard/gresham' || pathname === '/dashboard/agent') {
    return null;
  }

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
      <SidebarTrigger className="md:hidden">
        <Icons.menu />
      </SidebarTrigger>
      <h1 className="font-headline text-xl font-semibold">{title}</h1>
    </header>
  );
}
