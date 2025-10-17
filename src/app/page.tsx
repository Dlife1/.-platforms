import { redirect } from 'next/navigation';

export default function Home() {
  // Always redirect to the dashboard, as the user is always signed in.
  redirect('/dashboard');
}
