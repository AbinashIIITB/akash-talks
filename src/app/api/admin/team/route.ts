import { NextResponse } from 'next/server';
import { cmsErrorResponse } from '@/lib/cms/store';
import { guardTeam, inviteUrl } from '@/lib/team/guard';
import { createUser, listUsers } from '@/lib/team/users-store';

export const dynamic = 'force-dynamic';

// GET -> { users, me }
export async function GET() {
  const { principal, denied } = await guardTeam();
  if (denied) return denied;
  try {
    return NextResponse.json({ users: await listUsers(), me: { id: principal.id, kind: principal.kind, name: principal.name } });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}

// POST { email, name, role, leads_scope } -> { user, inviteUrl }   (the link is shown once)
export async function POST(req: Request) {
  const { principal, denied } = await guardTeam();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  try {
    const { user, token } = await createUser(body ?? {}, principal.email ?? principal.name);
    return NextResponse.json({ user, inviteUrl: inviteUrl(req, token) });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
