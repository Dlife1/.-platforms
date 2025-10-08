"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onUserCreate } from '@/ai/flows/on-user-create';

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
    // Simulate logging in the owner immediately.
    const setupOwner = async () => {
        // Ensure the owner's document exists in Firestore.
        // This is important for the rest of the app to function.
        await onUserCreate({
            uid: ownerUser.uid,
            displayName: ownerUser.displayName || 'Owner',
            email: ownerUser.email || 'owner@linkz.ai',
            profilePicture: ownerUser.photoURL || `https://avatar.vercel.sh/${ownerUser.uid}.png`,
        });
        setUser(ownerUser);
        setLoading(false);
    };
    setupOwner();
  }, []);

  return (
    <FirebaseContext.Provider value={{ user, loading }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export const useAuth = () => useContext(FirebaseContext);
