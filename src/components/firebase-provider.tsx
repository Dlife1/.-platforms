"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { app, auth as firebaseAuth } from '@/lib/firebase-client';
import { onUserCreate } from '@/ai/flows/on-user-create';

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

  useEffect(() => {
    if (app && firebaseAuth) {
      const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
        if (user) {
          // User is signed in.
          // This will be called only once on sign-in, or on page refresh if already signed in.
          try {
            await onUserCreate({
              uid: user.uid,
              displayName: user.displayName || 'Anonymous',
              email: user.email || '',
              profilePicture: user.photoURL || `https://avatar.vercel.sh/${user.uid}.png`,
            });
          } catch (error) {
            console.error("Error creating user profile in Firestore:", error);
          }
          setUser(user);
        } else {
          // User is signed out.
          setUser(null);
        }
        setLoading(false);
      });

      // Cleanup subscription on unmount
      return () => unsubscribe();
    } else {
        setLoading(false);
    }
  }, []);

  return (
    <FirebaseContext.Provider value={{ user, loading }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export const useAuth = () => useContext(FirebaseContext);
