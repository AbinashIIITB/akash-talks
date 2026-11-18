// Access to the Leads section.
// - Team accounts: the role decides (owner / leads). No second password.
// - Shared environment logins (bootstrap, before team accounts exist): also need LEADS_PASSWORD, which sets an
//   8 hour cookie bound to that login. The cookie is signed with a key derived from the password, so changing
//   the password locks everyone out of Leads.
import { SignJWT, jwtVerify } from 'jose';
import { createHash, timingSafeEqual } from 'crypto';
import { can, type Principal } from '@/lib/auth';

export const LEADS_COOKIE = 'leads_unlock';
export const LEADS_COOKIE_PATH = '/api/admin/leads';
export const LEADS_UNLOCK_HOURS = 8;

const password = () => process.env.LEADS_PASSWORD || '';

export function isLeadsPasswordConfigured(): boolean {
  return password().length > 0;
}

function signingKey(): Uint8Array {
  return createHash('sha256').update(`akashtalks-leads-unlock:${password()}:${process.env.ADMIN_JWT_SECRET ?? ''}`).digest();
}

const subjectOf = (p: Principal) => p.id ?? `bootstrap:${p.name}`;

export function verifyLeadsPassword(attempt: unknown): boolean {
  if (!isLeadsPasswordConfigured() || typeof attempt !== 'string') return false;
  const a = createHash('sha256').update(attempt).digest();
  const b = createHash('sha256').update(password()).digest();
  return timingSafeEqual(a, b);
}

export async function createLeadsToken(p: Principal): Promise<string> {
  return new SignJWT({ scope: 'leads' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(subjectOf(p))
    .setIssuedAt()
    .setExpirationTime(`${LEADS_UNLOCK_HOURS}h`)
    .sign(signingKey());
}

/** Does this person need the extra Leads password? */
export function needsLeadsPassword(p: Principal): boolean {
  return p.kind === 'bootstrap';
}

export async function checkLeadsUnlocked(p: Principal | null): Promise<boolean> {
  if (!p) return false;
  if (p.kind === 'account') return can(p, 'leads');
  if (!isLeadsPasswordConfigured()) return false;
  try {
    const { cookies } = await import('next/headers');
    const token = (await cookies()).get(LEADS_COOKIE)?.value;
    if (!token) return false;
    const { payload } = await jwtVerify(token, signingKey(), { algorithms: ['HS256'] });
    return payload.scope === 'leads' && payload.sub === subjectOf(p);
  } catch {
    return false;
  }
}
