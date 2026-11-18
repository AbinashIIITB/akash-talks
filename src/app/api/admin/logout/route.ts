import { NextResponse } from 'next/server';
import { LEADS_COOKIE, LEADS_COOKIE_PATH } from '@/lib/leads-lock';
import { SESSION_COOKIE } from '@/lib/security/session-token';

// Ends the session and re-locks Leads, so the next person on this browser starts clean.
export async function POST(req: Request) {
  const response = NextResponse.redirect(new URL('/admin/login', req.url), { status: 302 });
  response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
  response.cookies.set(LEADS_COOKIE, '', { httpOnly: true, path: LEADS_COOKIE_PATH, maxAge: 0 });
  return response;
}
