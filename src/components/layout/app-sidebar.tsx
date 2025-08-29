'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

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

const navItems = [
  { href: '/dashboard', icon: Icons.dashboard, label: 'Dashboard' },
  { href: '/dashboard/opportunities', icon: Icons.opportunities, label: 'Opportunities' },
  { href: '/dashboard/pitch', icon: Icons.pitch, label: 'Pitch Automation' },
  { href: '/dashboard/aria', icon: Icons.aria, label: 'ARIA Companion' },
  { href: '/dashboard/upload', icon: Icons.upload, label: 'Music Upload' },
  { href: '/dashboard/profile', icon: Icons.profile, label: 'Impact Profile' },
];

export default function AppSidebar() {
  const pathname = usePathname();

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
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <Separator className="my-2" />
        <div className="flex items-center gap-3 p-2 rounded-md transition-colors hover:bg-sidebar-accent">
          <Avatar className="h-9 w-9">
            <AvatarImage src="https://picsum.photos/100" alt="User Avatar" />
            <AvatarFallback>AV</AvatarFallback>
          </Avatar>
          <div className={cn("overflow-hidden transition-all duration-300 ease-in-out", "group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0")}>
            <p className="font-medium text-sm truncate">Alex Chroma</p>
            <p className="text-xs text-muted-foreground truncate">alex@chroma.co</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
