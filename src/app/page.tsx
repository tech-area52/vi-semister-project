import { redirect } from 'next/navigation';

export default async function Home() {
  // Defaulting to Admin Dashboard
  redirect('/admin/dashboard');
}
