import { db } from './mock-db';

export type UserPayload = {
  id: string;
  email: string;
  role: 'ADMIN' | 'DRIVER';
  name: string;
  companyId: string;
};

/**
 * Static session provider for UI components.
 * Returns the first available user from the live database.
 */
export async function getSession(): Promise<UserPayload | null> {
  const users = db.users.getAll();
  const admin = users.find(u => u.role === 'ADMIN');
  const driver = users.find(u => u.role === 'DRIVER');
  
  // Default to admin for admin routes, but return a driver session if that's the context
  // In a real app, this would be determined by a JWT cookie
  const user = admin || driver;

  if (!user) return null;
  
  return {
    id: user.id,
    email: user.email,
    role: user.role as 'ADMIN' | 'DRIVER',
    name: user.name,
    companyId: user.companyId,
  };
}

export async function login(payload: UserPayload) {}
export async function logout() {}
export async function encrypt(payload: UserPayload) { return ''; }
export async function decrypt(input: string): Promise<UserPayload> { 
  const session = await getSession();
  return session as UserPayload; 
}
