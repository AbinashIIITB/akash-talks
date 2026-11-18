import { NextResponse } from 'next/server';
import { can, getAdminUser, type Permission, type Principal } from '@/lib/auth';
import { checkLeadsUnlocked } from '@/lib/leads-lock';

type Guarded = { principal: Principal; denied: null } | { principal: null; denied: NextResponse };

/** Signed in + Leads access (+ the Leads password for shared logins). `perm` adds an owner-only check. */
export async function guardLeads(perm: Permission = 'leads'): Promise<Guarded> {
  const p = await getAdminUser();
  if (!p) return { principal: null, denied: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  if (!(await checkLeadsUnlocked(p))) return { principal: null, denied: NextResponse.json({ error: 'LEADS_LOCKED' }, { status: 403 }) };
  if (!can(p, perm)) {
    return { principal: null, denied: NextResponse.json({ error: 'Only an owner can do this.' }, { status: 403 }) };
  }
  return { principal: p, denied: null };
}

/** Back-compat: returns a response when denied. */
export async function leadsGuard(perm: Permission = 'leads'): Promise<NextResponse | null> {
  return (await guardLeads(perm)).denied;
}

export async function readJson<T extends object>(req: Request): Promise<Partial<T>> {
  try {
    const body = await req.json();
    return body && typeof body === 'object' ? body : {};
  } catch {
    return {};
  }
}
