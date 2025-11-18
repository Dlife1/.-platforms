
'use client';
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "@/components/layout/app-sidebar";
import AppHeader from "@/components/layout/app-header";
import { useAuth } from "@/components/firebase-provider";
import { Icons } from "@/components/icons";
import { GeminiChatBar } from "@/components/layout/gemini-chat-bar";


export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (loading) {
    return (
        <div className="w-screen h-screen flex items-center justify-center">
            <Icons.spinner className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  if (!user) {
    router.push('/login');
    return (
         <div className="w-screen h-screen flex items-center justify-center">
            <Icons.spinner className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  // The Gresham page uses a full-screen, custom layout.
  if (pathname === '/dashboard/gresham') {
    return <>{children}</>;
  }


  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1">
          <AppHeader />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-24">
            {children}
          </main>
          <GeminiChatBar />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
