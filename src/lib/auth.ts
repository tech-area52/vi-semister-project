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
 * Reconstructs session from cookies to support users stored in localStorage.
 */
export async function getSession(): Promise<UserPayload | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('fleetflow_session_id')?.value;
  const sessionRole = cookieStore.get('fleetflow_session_role')?.value as 'ADMIN' | 'DRIVER' | undefined;
  
  if (!sessionId) return null;

  const users = db.users.getAll();
  
  // Try to find the user in the static mock or localStorage-synced array
  let user = users.find(u => u.id === sessionId);
  
  // If not found in the array (e.g. server-side check of localStorage data), 
  // reconstruct minimal payload from cookies
  if (!user && sessionRole) {
    return {
      id: sessionId,
      email: 'user@fleetflow.local',
      role: sessionRole,
      name: sessionRole === 'ADMIN' ? 'Administrator' : 'Fleet Driver',
      companyId: 'c-1',
    };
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
