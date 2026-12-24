import { SITE_URL } from '@/lib/seo';
import { NextResponse } from 'next/server';
import { can, getAdminUser, type Principal } from '@/lib/auth';

export async function guardTeam(): Promise<{ principal: Principal; denied: null } | { principal: null; denied: NextResponse }> {
  const p = await getAdminUser();
  if (!p) return { principal: null, denied: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  if (!can(p, 'team')) return { principal: null, denied: NextResponse.json({ error: 'Only an owner can manage the team.' }, { status: 403 }) };
  return { principal: p, denied: null };
}

/** The token goes after "#", so it never reaches server logs or Referer headers. */
export function inviteUrl(req: Request, token: string): string {
  // Behind the production proxy req.url can point to the internal Next.js listener.
  const origin = process.env.NODE_ENV === 'development' ? new URL(req.url).origin : SITE_URL;
  return `${origin}/admin/invite#token=${encodeURIComponent(token)}`;
}
