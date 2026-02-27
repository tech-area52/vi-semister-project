import { redirect } from 'next/navigation';

export default function LoginPage() {
  // Automatically redirecting to dashboard as auth is disabled for stability
  redirect('/admin/dashboard');
  return null;
}
