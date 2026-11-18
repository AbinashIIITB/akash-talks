// Public: accept an invite (set a password). Rate limited per IP; tokens are single-use and expire in 7 days.
import { NextResponse } from 'next/server';
import { cmsErrorResponse } from '@/lib/cms/store';
import { LIMITS, clientIp, hit } from '@/lib/security/rate-limit';
import { SESSION_COOKIE, sessionCookieOptions, signSession } from '@/lib/security/session-token';
import { acceptInvite, inviteInfo } from '@/lib/team/users-store';

export const dynamic = 'force-dynamic';

const limited = () => NextResponse.json({ error: 'Too many attempts. Wait 15 minutes.' }, { status: 429 });

// POST { token } -> { email, name }   (check a link before showing the form)
// POST { token, password } -> sets the password and signs in
export async function POST(req: Request) {
  if (!(await hit(LIMITS.inviteIp, clientIp(req)))) return limited();
  const body = (await req.json().catch(() => ({}))) ?? {};
  const token = typeof body.token === 'string' ? body.token.slice(0, 200) : '';
  try {
    if (typeof body.password !== 'string') {
      const info = await inviteInfo(token);
      if (!info) return NextResponse.json({ error: 'This invite link is invalid or has expired. Ask the owner for a new one.' }, { status: 404 });
      return NextResponse.json(info);
    }
    const user = await acceptInvite(token, body.password);
    const res = NextResponse.json({ ok: true, role: user.role });
    res.cookies.set(
      SESSION_COOKIE,
      await signSession({ sub: user.id, role: user.role, name: user.name, sv: user.session_version }),
      sessionCookieOptions(),
    );
    return res;
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
