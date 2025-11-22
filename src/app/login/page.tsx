
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase-client';
import { useAuth } from '@/components/firebase-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/icons';

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard/agent');
    }
  }, [user, loading, router]);

  const handleSignIn = async () => {
    if (!auth) {
        console.error("Firebase Auth not initialized");
        return;
    }
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // The onAuthStateChanged listener in FirebaseProvider will handle the redirect.
    } catch (error) {
      console.error('Error signing in with Google: ', error);
    }
  };

  if (loading || user) {
    return (
        <div className="flex h-screen w-screen items-center justify-center">
            <Icons.spinner className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-headline">Welcome to LinkZ</CardTitle>
          <CardDescription>Sign in to access the IAED Strategic Agent.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSignIn} className="w-full">
            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="currentColor" d="M488 261.8C488 403.3 381.5 512 244 512 111.3 512 0 398.5 0 256S111.3 0 244 0c133.5 0 244 108.5 244 241.8v20zM244 64C147.3 64 64 147.3 64 244s83.3 180 180 180c92 0 170.5-68.5 179.3-159.2H244V256h169.5c-8.8 54.5-55.3 98.7-109.8 98.7-63.3 0-114.7-51.3-114.7-114.7s51.4-114.7 114.7-114.7c31.3 0 59.1 12.5 79.5 32.9L401.7 87C356.5 45.4 303.3 16 244 16z"></path>
            </svg>
            Sign in with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
