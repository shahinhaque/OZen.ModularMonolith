import { NextRequest, NextResponse } from 'next/server';

const PROTECTED_PATHS = ['/dashboard', '/products', '/profile'];
const GUEST_ONLY_PATHS = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has('ozen_auth_session');

  if (PROTECTED_PATHS.some((p) => pathname.startsWith(p)) && !hasSession) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (GUEST_ONLY_PATHS.some((p) => pathname.startsWith(p)) && hasSession) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/products/:path*', '/profile/:path*', '/login', '/register']
};
