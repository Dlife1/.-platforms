'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/firebase-client';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { onUserCreate } from '@/ai/flows/on-user-create';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/firebase-provider';
import { redirect } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      redirect('/dashboard');
    }
  }, [user, authLoading]);

  const handleLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!auth) {
        toast({variant: "destructive", title: "Firebase Error", description: "Authentication service is not available."});
        return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: 'Logged in successfully!' });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error.message,
      });
    }
    setLoading(false);
  };
  
  const handleSignUp = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!auth) {
        toast({variant: "destructive", title: "Firebase Error", description: "Authentication service is not available."});
        return;
    }
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // The onUserCreate flow is triggered by a Firebase Auth trigger in a real app,
      // but here we call it explicitly.
      await onUserCreate({
        uid: userCredential.user.uid,
        displayName: userCredential.user.displayName || email.split('@')[0],
        email: userCredential.user.email || 'no-email@linkz.ai',
        profilePicture: userCredential.user.photoURL || `https://avatar.vercel.sh/${userCredential.user.uid}.png`,
      });
      toast({ title: 'Account created and logged in!' });
    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.message,
      });
    }
    setLoading(false);
  }

  const handleGoogleSignIn = async () => {
    if (!auth) {
        toast({variant: "destructive", title: "Firebase Error", description: "Authentication service is not available."});
        return;
    }
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const result = await signInWithPopup(auth, provider);
      // The onUserCreate flow will handle document creation if it doesn't exist.
      await onUserCreate({
          uid: result.user.uid,
          displayName: result.user.displayName || email.split('@')[0],
          email: result.user.email || 'no-email@linkz.ai',
          profilePicture: result.user.photoURL || `https://avatar.vercel.sh/${result.user.uid}.png`,
      });
      toast({ title: 'Logged in with Google successfully!' });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message,
      });
    }
    setLoading(false);
  };
  
  if (authLoading) {
     return (
        <div className="w-screen h-screen flex items-center justify-center">
            <Skeleton className="h-full w-full" />
        </div>
    );
  }
  
  if (!auth || !db) {
    return (
      <div className="w-screen h-screen flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Configuration Error</CardTitle>
            <CardDescription>Firebase is not configured correctly.</CardDescription>
          </CardHeader>
          <CardContent>
            <p>The Firebase client could not be initialized. This is likely because the necessary environment variables are missing or incorrect.</p>
            <p className="mt-4">Please ensure your <code className="bg-muted p-1 rounded-sm text-sm">.env.local</code> file contains all the required <code className="bg-muted p-1 rounded-sm text-sm">NEXT_PUBLIC_FIREBASE_*</code> variables.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Icons.logo className="w-12 h-12 text-primary" />
          </div>
          <CardTitle className="font-headline">Welcome to LinkZ</CardTitle>
          <CardDescription>
            Sign in or create an account to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="artist@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={handleLogin} className="w-full" disabled={loading}>
                  {loading ? 'Loading...' : 'Sign In'}
                </Button>
                <Button onClick={handleSignUp} variant="secondary" className="w-full" disabled={loading}>
                  {loading ? 'Loading...' : 'Create Account'}
                </Button>
            </div>
          </form>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <svg
              className="mr-2 h-4 w-4"
              role="img"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 488 512"
            >
              <path
                fill="currentColor"
                d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-76.2 64.5c-20.3-19.2-46.7-31-76.7-31-60.2 0-109 48.8-109 109s48.8 109 109 109c63.6 0 102.3-44.4 105.8-66.9H248v-85.3h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"
              ></path>
            </svg>
            Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
