import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 bg-black text-white">
      <h2 className="mt-4 text-2xl font-semibold">Page Not Found</h2>
      <p className="mt-2 text-sm max-w-md">
        The page you are looking for does not exist. However you can click the button below to go back to the homepage.
      </p>
      <div className="mt-6">
        <Button asChild variant="destructive">
          <Link href="/">HOMEPAGE</Link>
        </Button>
      </div>
    </div>
  );
}
