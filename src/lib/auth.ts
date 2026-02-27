import { mockUsers } from './mock-db';

export type UserPayload = {
  id: string;
  email: string;
  role: 'ADMIN' | 'DRIVER';
  name: string;
  companyId: string;
};

/**
 * Static session provider for UI components.
 * Authentication logic removed to ensure stability and direct access.
 */
export async function getSession(): Promise<UserPayload | null> {
  const admin = mockUsers.find(u => u.role === 'ADMIN');
  if (!admin) return null;
  
  return {
    id: admin.id,
    email: admin.email,
    role: admin.role as 'ADMIN' | 'DRIVER',
    name: admin.name,
    companyId: admin.companyId,
  };
}

export async function login(payload: UserPayload) {}
export async function logout() {}
export async function encrypt(payload: UserPayload) { return ''; }
export async function decrypt(input: string): Promise<UserPayload> { 
  return await getSession() as UserPayload; 
}
