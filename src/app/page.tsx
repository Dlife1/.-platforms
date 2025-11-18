import { redirect } from 'next/navigation';

export default function Home() {
  // Always redirect to the login page as the entry point.
  // The login page will handle redirecting authenticated users to the dashboard.
  redirect('/login');
}
