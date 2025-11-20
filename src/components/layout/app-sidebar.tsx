
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useAuth } from '../firebase-provider';
import { auth } from '@/lib/firebase-client';
import { Button } from '../ui/button';
import { LogOut, FileJson, Combine, Link as LinkIcon, Rocket, Wand, Heart, Map, Users, Film, Smartphone, Banknote, FileText, Shield } from 'lucide-react';

const navItems = [
    { href: '/dashboard', icon: Icons.dashboard, label: 'Dashboard' },
    { href: '/dashboard/opportunities', icon: Icons.opportunities, label: 'Opportunities' },
    { href: '/dashboard/pitch', icon: Icons.pitch, label: 'Pitch Automation' },
    { href: '/dashboard/aria', icon: Icons.aria, label: 'ARIA Companion' },
    { href: '/dashboard/assembler', icon: Combine, label: 'Album Assembler' },
    { href: '/dashboard/upload', icon: Icons.upload, label: 'Music Upload' },
    { href: '/dashboard/profile', icon: Icons.profile, label: 'Impact Profile' },
    { href: '/dashboard/royalties', icon: Banknote, label: 'Royalties' },
    { href: '/dashboard/statement', icon: FileText, label: 'Royalty Statement' },
    { href: '/dashboard/cash-out', icon: Icons.cashOut, label: 'Cash Out' },
    { href: '/dashboard/connections', icon: LinkIcon, label: 'Connections' },
];

const mcpTools = [
    { href: '/dashboard/gresham', icon: Icons.dashboard, label: 'Gresham Dashboard'},
    { href: '/dashboard/mission-control', icon: Rocket, label: 'Mission Control' },
    { href: '/dashboard/debrief', icon: FileJson, label: 'Debrief' },
];

const newNavItems = [
    { href: '/dashboard/engagement', icon: Heart, label: 'Engagement' },
    { href: '/dashboard/touring', icon: Map, label: 'Touring' },
    { href: '/dashboard/collaborations', icon: Users, label: 'Collaborations' },
    { href: '/dashboard/dreamtrack', icon: Film, label: 'DreamTrack' },
];

const experimentalNavItems = [
    { href: '/dashboard/studio', icon: Wand, label: 'Catalyst GTM' },
    { href: '/dashboard/agent', icon: Shield, label: 'Agent E2E' },
    { href: '/dashboard/gemini-extension', icon: Icons.gemini, label: 'Gemini Extension' },
    { href: '/dashboard/native', icon: Smartphone, label: 'Native UI' },
];


export default function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    if (!auth) return;
    await auth.signOut();
    router.push('/login');
  };

  const getInitials = (name?: string | null) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1) {
      return names[0][0] + names[names.length - 1][0];
    }
    return name.substring(0, 2);
  };


  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2">
          <Icons.logo className="w-8 h-8 text-primary" />
          <span className="font-headline text-2xl font-semibold">LinkZ</span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                className="justify-start"
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
          <Separator className="my-2" />
          <p className="px-4 text-xs text-muted-foreground font-semibold tracking-wider uppercase mb-1 group-data-[collapsible=icon]:hidden">MCP</p>
          {mcpTools.map((item) => (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    className="justify-start"
                    tooltip={item.label}
                >
                    <Link href={item.href}>
                        <item.icon className="h-5 w-5" />
                        <span>{item.label}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
          <Separator className="my-2" />
          <p className="px-4 text-xs text-muted-foreground font-semibold tracking-wider uppercase mb-1 group-data-[collapsible=icon]:hidden">Strategy</p>
           {newNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                className="justify-start"
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
           <Separator className="my-2" />
          <p className="px-4 text-xs text-muted-foreground font-semibold tracking-wider uppercase mb-1 group-data-[collapsible=icon]:hidden">Experiments</p>
           {experimentalNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                className="justify-start"
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <Separator className="my-2" />
        <div className="flex items-center gap-3 p-2 rounded-md transition-colors hover:bg-sidebar-accent">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user?.photoURL || ''} alt="User Avatar" />
            <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
          </Avatar>
          <div className={cn("overflow-hidden transition-all duration-300 ease-in-out", "group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0")}>
            <p className="font-medium text-sm truncate">{user?.displayName || 'User'}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className={cn("h-8 w-8 ml-auto", "group-data-[collapsible=icon]:hidden")}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
