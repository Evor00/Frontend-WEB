import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || '';

// Matriz de acceso por rol
const ROUTE_ROLES: { pattern: RegExp; roles: string[] }[] = [
  { pattern: /^\/admin(\/.*)?$/, roles: ['ADMIN'] },
  { pattern: /^\/products\/[^/]+$/, roles: ['CUSTOMER', 'ADMIN'] },
  { pattern: /^\/$/, roles: ['CUSTOMER', 'ADMIN'] },
];

const PUBLIC_ROUTES = ['/login', '/register'];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next();
  }

  const match = ROUTE_ROLES.find((r) => r.pattern.test(pathname));
  if (!match) {
    return NextResponse.next();
  }

  const token = req.cookies.get('token')?.value;

  if (!token) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(JWT_SECRET));
    const role = payload.role as string;

    if (!match.roles.includes(role)) {
      return NextResponse.redirect(new URL('/', req.url));
    }

    return NextResponse.next();
  } catch {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ['/', '/products/:id', '/admin/:path*'],
};
