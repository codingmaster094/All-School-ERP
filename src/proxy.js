import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';

const PROTECTED_PREFIXES = ['/admin', '/teacher', '/student', '/parent', '/staff'];

export async function proxy(req) {
  const { pathname } = req.nextUrl;

  const matchedRole = PROTECTED_PREFIXES.find(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!matchedRole) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session?.userId || !session?.role) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  const expectedPrefix = `/${session.role}`;
  if (matchedRole !== expectedPrefix) {
    return NextResponse.redirect(new URL(expectedPrefix, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/teacher/:path*', '/student/:path*', '/parent/:path*', '/staff/:path*'],
};
