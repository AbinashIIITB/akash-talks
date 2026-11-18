import { NextResponse } from 'next/server';
import { cmsErrorResponse } from '@/lib/cms/store';
import { guardTeam, inviteUrl } from '@/lib/team/guard';
import { deleteUser, reissueInvite, signOutEverywhere, updateUser } from '@/lib/team/users-store';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

// PATCH { name?, role?, leads_scope?, active? } -> { user }
// PATCH { action: 'invite' }   -> { user, inviteUrl }  new link; also resets the password
// PATCH { action: 'signout' }  -> { ok }               ends every session of this person
export async function PATCH(req: Request, { params }: Ctx) {
  const { principal, denied } = await guardTeam();
  if (denied) return denied;
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) ?? {};
  try {
    if (body.action === 'invite') {
      const { user, token } = await reissueInvite(id);
      return NextResponse.json({ user, inviteUrl: inviteUrl(req, token) });
    }
    if (body.action === 'signout') {
      await signOutEverywhere(id);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ user: await updateUser(id, body, principal.id) });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { principal, denied } = await guardTeam();
  if (denied) return denied;
  const { id } = await params;
  try {
    await deleteUser(id, principal.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
