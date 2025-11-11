import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 bg-black text-white">
      <h1 className="text-9xl font-bold text-primary">404</h1>
      <h2 className="mt-4 text-2xl font-semibold tracking-widest">PAGE NOT FOUND</h2>
      <p className="mt-2 text-sm text-muted-foreground max-w-sm">
        The page you are looking for might have been removed had its name changed or is temporarily unavailable.
      </p>
      <div className="mt-6 flex gap-4">
        <Button asChild>
          <Link href="/dashboard">GO TO DASHBOARD</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">GO HOME</Link>
        </Button>
      </div>
    </div>
  );
}
