import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, readSession, type Role } from './lib/security/session-token';

// Page-level routing only (the API routes enforce permissions themselves, against the database).
const PUBLIC_ADMIN = ['/admin/login', '/admin/invite'];
const HOME: Record<Role, string> = { owner: '/admin', editor: '/admin', leads: '/admin/leads' };

function allowedPage(role: Role, path: string): boolean {
  if (role === 'owner') return true;
  const isLeads = path === '/admin/leads' || path.startsWith('/admin/leads/');
  const isTeam = path === '/admin/team' || path.startsWith('/admin/team/');
  if (role === 'leads') return isLeads;
  return !isLeads && !isTeam; // editor
}

/** Blocks cross-site writes (CSRF) to the admin API: the browser's Origin must be this site. */
function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return req.headers.get('sec-fetch-site') !== 'cross-site';
  try {
    return new URL(origin).host === req.headers.get('host');
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/admin')) {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method) && !sameOrigin(request)) {
      return NextResponse.json({ error: 'Cross-site request blocked' }, { status: 403 });
    }
    return NextResponse.next();
  }

  if (PUBLIC_ADMIN.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return NextResponse.next();

  const session = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const res = NextResponse.redirect(new URL('/admin/login', request.url));
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  if (!allowedPage(session.role, pathname)) return NextResponse.redirect(new URL(HOME[session.role], request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
