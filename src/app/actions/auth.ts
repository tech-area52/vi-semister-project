"use server";

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function loginAction(formData: FormData) {
  // Logic simplified: always redirect to dashboard
  revalidatePath('/', 'layout');
  redirect('/admin/dashboard');
}

export async function registerAdminAction(formData: FormData) {
  revalidatePath('/', 'layout');
  redirect('/admin/dashboard');
}

export async function logoutAction() {
  revalidatePath('/', 'layout');
  redirect('/login');
}
