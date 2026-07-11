import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request:NextRequest) {
  const path = request.nextUrl.pathname;

  const isProtectedPath = path === '/';

  
  const isLoggedIn = request.cookies.get('isLoggedIn')?.value === 'true';

  if (isProtectedPath && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (path === '/login' && isLoggedIn) {
    return NextResponse.redirect(new URL('/', request.url));
  }
}

export const config = {
  matcher: ['/', '/login'],
};