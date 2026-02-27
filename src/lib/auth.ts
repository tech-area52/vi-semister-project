import { db } from './mock-db';
import { cookies } from 'next/headers';

export type UserPayload = {
  id: string;
  email: string;
  role: 'ADMIN' | 'DRIVER';
  name: string;
  companyId: string;
};

/**
 * Static session provider for UI components.
 * Returns the user based on a 'fleetflow_session_id' cookie.
 */
export async function getSession(): Promise<UserPayload | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('fleetflow_session_id')?.value;
  
  const users = db.users.getAll();
  
  // Find user by session ID if it exists, otherwise fallback to first admin
  let user = sessionId ? users.find(u => u.id === sessionId) : null;
  
  if (!user) {
    user = users.find(u => u.role === 'ADMIN') || users[0];
  }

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
