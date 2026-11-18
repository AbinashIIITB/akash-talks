import { NextResponse } from 'next/server';
import { BOOTSTRAP_USERS, bootstrapAllowed, checkBootstrapCredentials } from '@/lib/auth';
import { LIMITS, clientIp, hit, reset } from '@/lib/security/rate-limit';
import { SESSION_COOKIE, isSessionConfigured, sessionCookieOptions, signSession } from '@/lib/security/session-token';
import { authenticate } from '@/lib/team/users-store';

export const dynamic = 'force-dynamic';

const GENERIC = 'Wrong email or password.';
const deny = (message = GENERIC, status = 401) => NextResponse.json({ success: false, message }, { status });

// POST { username (email, or "admin"/"editor" before the first owner account exists), password }
export async function POST(req: Request) {
  if (!isSessionConfigured()) {
    return deny('Admin login is not set up: ADMIN_JWT_SECRET (32+ characters) is missing on the server.', 503);
  }
  let username = '';
  let password = '';
  try {
    const body = await req.json();
    username = typeof body?.username === 'string' ? body.username.trim().slice(0, 200) : '';
    password = typeof body?.password === 'string' ? body.password.slice(0, 200) : '';
  } catch {
    return deny('Invalid request', 400);
  }
  if (!username || !password) return deny();

  const ip = clientIp(req);
  const [ipOk, accountOk] = await Promise.all([hit(LIMITS.loginIp, ip), hit(LIMITS.loginAccount, username)]);
  if (!ipOk || !accountOk) return deny('Too many sign-in attempts. Wait 15 minutes and try again.', 429);

  try {
    let token: string | null = null;
    if (username.toLowerCase() in BOOTSTRAP_USERS && !username.includes('@')) {
      const role = (await bootstrapAllowed()) ? checkBootstrapCredentials(username.toLowerCase(), password) : null;
      if (role) token = await signSession({ sub: `bootstrap:${username.toLowerCase()}`, role, name: username.toLowerCase(), sv: 0 });
    } else {
      const user = await authenticate(username, password);
      if (user) token = await signSession({ sub: user.id, role: user.role, name: user.name, sv: user.session_version });
    }
    if (!token) {
      await new Promise((r) => setTimeout(r, 400));
      return deny();
    }
    await reset(LIMITS.loginAccount, username);
    const res = NextResponse.json({ success: true });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    console.error('[admin/login]', err instanceof Error ? err.message : err);
    return deny('Sign-in is unavailable right now. Try again shortly.', 503);
  }
}
