
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const secretKey = process.env.JWT_SECRET || 'fleetflow_super_secret_key_12345';
const key = new TextEncoder().encode(secretKey);

export type UserPayload = {
  id: string;
  email: string;
  role: 'ADMIN' | 'DRIVER';
  name: string;
  companyId: string;
};

export async function encrypt(payload: UserPayload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(key);
}

export async function decrypt(input: string): Promise<UserPayload> {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ['HS256'],
  });
  return payload as UserPayload;
}

export async function login(payload: UserPayload) {
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const session = await encrypt(payload);

  const cookieStore = await cookies();
  cookieStore.set('session', session, { 
    expires, 
    httpOnly: true, 
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/' 
  });
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.set('session', '', { expires: new Date(0) });
}

/**
 * getSession is now compatible with both Server Components/Actions 
 * and Middleware by optionally accepting a NextRequest.
 */
export async function getSession(req?: NextRequest): Promise<UserPayload | null> {
  let sessionToken: string | undefined;

  if (req) {
    // When called from middleware
    sessionToken = req.cookies.get('session')?.value;
  } else {
    // When called from RSC or Server Actions
    const cookieStore = await cookies();
    sessionToken = cookieStore.get('session')?.value;
  }

  if (!sessionToken) return null;
  
  try {
    return await decrypt(sessionToken);
  } catch (err) {
    return null;
  }
}

export async function updateSession(request: NextRequest) {
  const session = request.cookies.get('session')?.value;
  if (!session) return;

  try {
    const parsed = await decrypt(session);
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const res = NextResponse.next();
    res.cookies.set({
      name: 'session',
      value: await encrypt(parsed),
      httpOnly: true,
      expires,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    });
    return res;
  } catch (e) {
    return;
  }
}
