
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from './lib/auth';

export async function middleware(request: NextRequest) {
  const session = await getSession(request);
  const { pathname } = request.nextUrl;

  // 1. Skip static assets and internal Next.js routes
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

  // 2. If not logged in and trying to access protected route -> Login
  if (!session) {
    if (isAdminPath || isDriverPath) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  // 3. If logged in and on an auth page (login/register) -> Dashboard
  if (isAuthPath) {
    const redirectUrl = session.role === 'ADMIN' ? '/admin/dashboard' : '/driver';
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  // 4. Role-based protection
  if (isAdminPath && session.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/driver', request.url));
  }
  
  if (isDriverPath && session.role !== 'DRIVER') {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  // 5. Special case for root path
  if (pathname === '/') {
    const redirectUrl = session.role === 'ADMIN' ? '/admin/dashboard' : '/driver';
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
