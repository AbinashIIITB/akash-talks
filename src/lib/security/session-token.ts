// Admin session cookie (JWT). Free of database code so the proxy can import it.
import { SignJWT, jwtVerify } from 'jose';

export type Role = 'owner' | 'editor' | 'leads';

export interface SessionClaims {
  /** admin_users.id, or "bootstrap:admin" / "bootstrap:editor" for the environment passwords. */
  sub: string;
  role: Role;
  name: string;
  /** admin_users.session_version at login; bumping it logs that person out everywhere. */
  sv: number;
}

export const SESSION_COOKIE = 'admin_token';
export const SESSION_HOURS = 12;

function secretKey(): Uint8Array | null {
  const s = process.env.ADMIN_JWT_SECRET;
  return s && s.length >= 32 ? new TextEncoder().encode(s) : null;
}

export function isSessionConfigured(): boolean {
  return secretKey() !== null;
}

export async function signSession(claims: SessionClaims): Promise<string> {
  const key = secretKey();
  if (!key) throw new Error('ADMIN_JWT_SECRET is missing or shorter than 32 characters.');
  return new SignJWT({ role: claims.role, name: claims.name, sv: claims.sv })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(key);
}

export async function readSession(token: string | undefined): Promise<SessionClaims | null> {
  const key = secretKey();
  if (!key || !token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    const role = payload.role;
    if (typeof payload.sub !== 'string' || (role !== 'owner' && role !== 'editor' && role !== 'leads')) return null;
    return { sub: payload.sub, role, name: String(payload.name ?? ''), sv: Number(payload.sv ?? 0) };
  } catch {
    return null;
  }
}

export const sessionCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: SESSION_HOURS * 60 * 60,
});
