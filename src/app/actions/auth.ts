
"use server";

import { login, logout, getSession } from '@/lib/auth';
import { db, User, Role } from '@/lib/mock-db';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

/**
 * Handle user login with custom password verification
 */
export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required' };
  }

  const user = db.users.find(email);

  if (!user) {
    return { error: 'Invalid email or password' };
  }

  // Check if password matches. 
  let isMatch = false;
  if (user.password) {
    if (user.password.startsWith('$2')) {
      isMatch = await bcrypt.compare(password, user.password);
    } else {
      isMatch = password === user.password;
    }
  } else {
    // Fallback for demo users without a defined password property
    isMatch = password === 'password';
  }

  if (!isMatch) {
    return { error: 'Invalid email or password' };
  }

  // Set the session cookie
  await login({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    companyId: user.companyId,
  });

  // Revalidate the entire site to ensure layouts update with session data
  revalidatePath('/', 'layout');

  // Determine target path
  const targetPath = user.role === 'ADMIN' ? '/admin/dashboard' : '/driver';
  
  // Use Next.js redirect for reliable navigation
  redirect(targetPath);
}

/**
 * Register a new Admin and their Company
 */
export async function registerAdminAction(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const companyName = formData.get('companyName') as string;

  if (db.users.find(email)) {
    return { error: 'User already exists' };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const companyId = 'c-' + Math.random().toString(36).substr(2, 9);
  const userId = 'u-' + Math.random().toString(36).substr(2, 9);

  const newUser: User = {
    id: userId,
    name,
    email,
    password: hashedPassword,
    role: 'ADMIN',
    companyId
  };

  db.users.create(newUser);

  await login({
    id: userId,
    email,
    role: 'ADMIN',
    name,
    companyId
  });

  revalidatePath('/', 'layout');
  redirect('/admin/dashboard');
}

/**
 * Admin creates a new Driver user
 */
export async function createDriverAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    return { error: 'Unauthorized' };
  }

  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const licenseNumber = formData.get('licenseNumber') as string;

  if (db.users.find(email)) {
    return { error: 'Driver email already in use' };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = 'u-' + Math.random().toString(36).substr(2, 9);
  const driverId = 'd-' + Math.random().toString(36).substr(2, 9);

  // Create User Account
  db.users.create({
    id: userId,
    name,
    email,
    password: hashedPassword,
    role: 'DRIVER',
    companyId: session.companyId
  });

  // Create Driver Profile
  db.drivers.create({
    id: driverId,
    name,
    licenseNumber,
    status: 'OFF_DUTY',
    companyId: session.companyId,
    userId
  });

  revalidatePath('/admin/drivers');
  return { success: true };
}

export async function logoutAction() {
  await logout();
  revalidatePath('/', 'layout');
  redirect('/login');
}
