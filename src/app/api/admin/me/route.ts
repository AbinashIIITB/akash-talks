import { NextResponse } from 'next/server';
import { bootstrapAllowed, can, getAdminUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET -> { name, email, role, kind, can: { content, leads, team }, bootstrap }
export async function GET() {
  const p = await getAdminUser();
  if (!p) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({
    name: p.name,
    email: p.email,
    role: p.role,
    kind: p.kind,
    can: { content: can(p, 'content'), leads: can(p, 'leads'), team: can(p, 'team') },
    bootstrap: p.kind === 'bootstrap' && (await bootstrapAllowed()),
  });
}
