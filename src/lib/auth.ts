// Admin authentication and permissions.
//
// People sign in with their own account (table admin_users, created from the Team page by an owner).
// The shared environment passwords (ADMIN_PASSWORD -> owner, EDITOR_PASSWORD -> editor) only work until the
// first owner account has a password: they exist to bootstrap the first owner and as a fallback before the
// team migration is run. Every request re-checks the account in the database, so removing someone, changing
// their role or "sign out everywhere" takes effect immediately.
import { cache } from 'react';
import { createHash, timingSafeEqual } from 'crypto';
import { SESSION_COOKIE, readSession, type Role, type SessionClaims } from '@/lib/security/session-token';
import { findUserById, hasActiveOwner, type LeadsScope } from '@/lib/team/users-store';

export type { Role };

export type Permission = 'content' | 'leads' | 'leads:admin' | 'team';

const GRANTS: Record<Role, Permission[]> = {
  owner: ['content', 'leads', 'leads:admin', 'team'],
  editor: ['content'],
  leads: ['leads'],
};

export interface Principal {
  /** admin_users.id, or null for the shared environment logins. */
  id: string | null;
  kind: 'account' | 'bootstrap';
  role: Role;
  name: string;
  email: string | null;
  leadsScope: LeadsScope;
  /** Kept for code that still reads `session.role` (audit `updated_by`). */
  [key: string]: unknown;
}

export function can(p: Principal | null | undefined, perm: Permission): boolean {
  return Boolean(p && GRANTS[p.role].includes(perm));
}

export const BOOTSTRAP_USERS: Record<string, Role> = { admin: 'owner', editor: 'editor' };

function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
}

export function isAdminLoginConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD) || Boolean(process.env.ADMIN_JWT_SECRET);
}

/** Shared env password check (bootstrap). Returns the role, or null. */
export function checkBootstrapCredentials(username: string, password: string): Role | null {
  const admin = process.env.ADMIN_PASSWORD;
  const editor = process.env.EDITOR_PASSWORD;
  if (username === 'admin' && admin && safeEqual(password, admin)) return 'owner';
  if (username === 'editor' && editor && safeEqual(password, editor)) return 'editor';
  return null;
}

/** Bootstrap logins stop as soon as one owner account is ready. */
export async function bootstrapAllowed(): Promise<boolean> {
  try {
    return !(await hasActiveOwner());
  } catch {
    return false;
  }
}

async function principalFrom(claims: SessionClaims): Promise<Principal | null> {
  if (claims.sub.startsWith('bootstrap:')) {
    if (!(await bootstrapAllowed())) return null;
    return { id: null, kind: 'bootstrap', role: claims.role, name: claims.name || claims.role, email: null, leadsScope: 'all' };
  }
  const user = await findUserById(claims.sub).catch(() => null);
  if (!user || !user.active || user.invite_pending || user.session_version !== claims.sv) return null;
  return { id: user.id, kind: 'account', role: user.role, name: user.name, email: user.email, leadsScope: user.leads_scope };
}

const loadPrincipal = cache(async (token: string): Promise<Principal | null> => {
  const claims = await readSession(token);
  return claims ? principalFrom(claims) : null;
});

/** The signed-in person (any role), or null. */
export async function getAdminUser(): Promise<Principal | null> {
  try {
    const { cookies } = await import('next/headers');
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    return token ? await loadPrincipal(token) : null;
  } catch {
    return null;
  }
}

/**
 * Website-content access (owner, editor). Used by every content, records, media, upload, SEO and preview route,
 * so a Leads-only account gets 401 there.
 */
export async function checkAdminAuth(): Promise<Principal | null> {
  const p = await getAdminUser();
  return can(p, 'content') ? p : null;
}
