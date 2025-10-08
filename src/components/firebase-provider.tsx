"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { app, auth as firebaseAuth } from '@/lib/firebase-client';

// --- MOCK USER FOR OWNER ---
const ownerUser: User = {
    uid: 'pO38Monp8hVrG4PkIXkKl7oB2l23',
    email: 'zacd87@gmail.com',
    displayName: 'Zac𝕯ʷ प्रॉब्लमᵃ𝔠ᵗ❦︎ᵗˢ',
    photoURL: `https://avatar.vercel.sh/pO38Monp8hVrG4PkIXkKl7oB2l23.png`,
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    providerId: 'firebase',
    tenantId: null,
    delete: async () => {},
    getIdToken: async () => 'mock-token',
    getIdTokenResult: async () => ({
        token: 'mock-token',
        claims: {},
        authTime: '',
        issuedAtTime: '',
        signInProvider: null,
        signInSecondFactor: null,
        expirationTime: '',
    }),
    reload: async () => {},
    toJSON: () => ({}),
};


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
    // Ensure firebase is initialized before trying to use it.
    if (app && firebaseAuth) {
        // Simulate logging in the owner immediately.
        setUser(ownerUser);
    }
    setLoading(false);
  }, []);

  return (
    <FirebaseContext.Provider value={{ user, loading }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export const useAuth = () => useContext(FirebaseContext);
