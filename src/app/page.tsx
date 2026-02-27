import { redirect } from 'next/navigation';

export default async function Home() {
  // Direct entry to Admin Dashboard to avoid login friction
  redirect('/admin/dashboard');
}
