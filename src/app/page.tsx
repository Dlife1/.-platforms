'use client';

import { useEffect } from 'react';
import { redirect } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  useEffect(() => {
    // Always redirect to the dashboard, as the user is always signed in.
    redirect('/dashboard');
  }, []);

  // Show a loading skeleton while the redirect is happening.
  return (
    <div className="w-screen h-screen flex items-center justify-center">
      <Skeleton className="h-full w-full" />
    </div>
  );
}
