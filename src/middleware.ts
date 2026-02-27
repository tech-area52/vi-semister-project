import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // Passthrough middleware to avoid infinite redirect loops
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
