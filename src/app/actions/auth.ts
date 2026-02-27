"use server";

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

export async function loginAction(formData: FormData) {
  // Logic simplified: always redirect to dashboard
  revalidatePath('/', 'layout');
  redirect('/admin/dashboard');
}

export async function setSessionAction(userId: string, role: 'ADMIN' | 'DRIVER') {
  const cookieStore = await cookies();
  // Store both ID and Role so the server can verify access for localStorage-only users
  cookieStore.set('fleetflow_session_id', userId, { path: '/' });
  cookieStore.set('fleetflow_session_role', role, { path: '/' });
  
  revalidatePath('/', 'layout');
  if (role === 'ADMIN') {
    redirect('/admin/dashboard');
  } else {
    redirect('/driver');
  }
}

export async function registerAdminAction(formData: FormData) {
  revalidatePath('/', 'layout');
  redirect('/admin/dashboard');
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('fleetflow_session_id');
  cookieStore.delete('fleetflow_session_role');
  revalidatePath('/', 'layout');
  redirect('/');
}
