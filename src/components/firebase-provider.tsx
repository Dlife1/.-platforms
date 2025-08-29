"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase-client';
import { usePathname, useRouter } from 'next/navigation';
import { Skeleton } from './ui/skeleton';

type FirebaseContextValue = {
    user: User | null;
    loading: boolean;
};

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  loading: true,
});

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;

    const isAuthPage = pathname === '/login';

    if (!user && !isAuthPage) {
      router.push('/login');
    } else if (user && isAuthPage) {
      router.push('/dashboard');
    }
  }, [user, loading, pathname, router]);

  const isAuthPage = pathname === '/login';
  const showContent = (user && !isAuthPage) || (!user && isAuthPage);

  if (loading || !showContent) {
    return (
        <div className="w-screen h-screen flex items-center justify-center">
            <Skeleton className="h-full w-full" />
        </div>
    );
  }
  
  return (
    <FirebaseContext.Provider value={{ user, loading }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export const useAuth = () => useContext(FirebaseContext);
