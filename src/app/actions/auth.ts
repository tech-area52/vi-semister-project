"use server";

import { login, logout } from '@/lib/auth';
import { mockUsers } from '@/lib/mock-db';
import { redirect } from 'next/navigation';

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  // Simple mock validation
  const user = mockUsers.find(u => u.email === email);

  if (!user || password !== 'password') {
    return { error: 'Invalid email or password' };
  }

  await login({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  return { success: true };
}

export async function logoutAction() {
  await logout();
  redirect('/login');
}