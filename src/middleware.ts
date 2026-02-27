import { NextRequest, NextResponse } from 'next/server';
import { getSession } from './lib/auth';

export async function middleware(request: NextRequest) {
  const session = await getSession();
  const { pathname } = request.nextUrl;

  // Paths requiring authentication
  const isAuthPath = pathname === '/login';
  const isAdminPath = pathname.startsWith('/admin');
  const isDriverPath = pathname.startsWith('/driver');

  if (!session && (isAdminPath || isDriverPath)) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (session && isAuthPath) {
    const redirectUrl = session.role === 'ADMIN' ? '/admin/dashboard' : '/driver';
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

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
  matcher: ['/admin/:path*', '/driver/:path*', '/login'],
};