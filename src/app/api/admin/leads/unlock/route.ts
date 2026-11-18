import { NextResponse } from 'next/server';
import { can, getAdminUser } from '@/lib/auth';
import {
  LEADS_COOKIE,
  LEADS_COOKIE_PATH,
  LEADS_UNLOCK_HOURS,
  checkLeadsUnlocked,
  createLeadsToken,
  isLeadsPasswordConfigured,
  needsLeadsPassword,
  verifyLeadsPassword,
} from '@/lib/leads-lock';
import { LIMITS, clientIp, hit, reset } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';

// GET -> { configured, unlocked, forbidden, needsPassword }
export async function GET() {
  const p = await getAdminUser();
  if (!p) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!can(p, 'leads')) {
    return NextResponse.json({ configured: true, unlocked: false, forbidden: true, needsPassword: false });
  }
  return NextResponse.json({
    configured: needsLeadsPassword(p) ? isLeadsPasswordConfigured() : true,
    unlocked: await checkLeadsUnlocked(p),
    forbidden: false,
    needsPassword: needsLeadsPassword(p),
  });
}

// POST { password } -> unlock Leads for LEADS_UNLOCK_HOURS (shared environment logins only).
export async function POST(req: Request) {
  const p = await getAdminUser();
  if (!p) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!can(p, 'leads')) return NextResponse.json({ error: 'No access to Leads.' }, { status: 403 });
  if (!needsLeadsPassword(p)) return NextResponse.json({ ok: true });
  if (!isLeadsPasswordConfigured()) {
    return NextResponse.json({ error: 'The Leads password is not set up yet. Add LEADS_PASSWORD to the server environment.' }, { status: 503 });
  }
  const ip = clientIp(req);
  if (!(await hit(LIMITS.leadsUnlockIp, ip))) {
    return NextResponse.json({ error: 'Too many wrong attempts. Try again in 15 minutes.' }, { status: 429 });
  }
  let body: { password?: unknown } = {};
  try {
    body = await req.json();
  } catch {}
  if (!verifyLeadsPassword(body.password)) {
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ error: 'Wrong Leads password.' }, { status: 403 });
  }
  await reset(LIMITS.leadsUnlockIp, ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(LEADS_COOKIE, await createLeadsToken(p), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: LEADS_COOKIE_PATH,
    maxAge: LEADS_UNLOCK_HOURS * 60 * 60,
  });
  return res;
}

// DELETE -> lock Leads again.
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(LEADS_COOKIE, '', { httpOnly: true, path: LEADS_COOKIE_PATH, maxAge: 0 });
  return res;
}
