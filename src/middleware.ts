import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // Authentication disabled to resolve redirection issues.
  // All routes are now accessible.
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
