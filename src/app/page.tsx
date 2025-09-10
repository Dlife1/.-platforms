'use client';

import { useEffect } from 'react';
import { useAuth } from '@/components/firebase-provider';
import { redirect } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (user) {
        redirect('/dashboard');
      } else {
        redirect('/login');
      }
    }
  }, [user, loading]);

  return (
    <div className="w-screen h-screen flex items-center justify-center">
      <Skeleton className="h-full w-full" />
    </div>
  );
}
