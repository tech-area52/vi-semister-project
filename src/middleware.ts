
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from './lib/auth';

export async function middleware(request: NextRequest) {
  const session = await getSession(request);
  const { pathname } = request.nextUrl;

  // Static assets and auth endpoints
  if (
    pathname.startsWith('/_next') || 
    pathname.startsWith('/api') || 
    pathname === '/favicon.ico' ||
    pathname.startsWith('/fonts')
  ) {
    return NextResponse.next();
  }

  const isAuthPath = pathname === '/login' || pathname === '/register';
  const isAdminPath = pathname.startsWith('/admin');
  const isDriverPath = pathname.startsWith('/driver');

  // 1. If not logged in and trying to access protected route
  if (!session && (isAdminPath || isDriverPath)) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. If logged in and trying to access login/register, redirect to their home
  if (session && isAuthPath) {
    const redirectUrl = session.role === 'ADMIN' ? '/admin/dashboard' : '/driver';
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // 3. Role-based protection
  if (session) {
    if (isAdminPath && session.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/driver', request.url));
    }
    if (isDriverPath && session.role !== 'DRIVER') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
