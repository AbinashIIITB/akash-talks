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
  return `${new URL(req.url).origin}/admin/invite#token=${token}`;
}
