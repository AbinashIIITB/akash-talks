// Untrusted form input: trims, strips control characters and caps every field before it reaches the
// sheet, CRMs, email or the database. Also guards the public form endpoints with rate limits.
import { NextResponse } from 'next/server';
import { LIMITS, clientIp, hit } from '@/lib/security/rate-limit';

const LIMITS_CHARS = {
  name: 80,
  email: 200,
  message: 2000,
  college: 200,
  leadType: 60,
  sourcePage: 300,
} as const;

/** Single line, no control characters, capped. */
export function line(v: unknown, max: number): string {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

/** Multi-line text (keeps newlines), capped. */
export function text(v: unknown, max: number): string {
  return typeof v === 'string'
    ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]+/g, '').trim().slice(0, max)
    : '';
}

export const clean = {
  name: (v: unknown) => line(v, LIMITS_CHARS.name),
  email: (v: unknown) => {
    const e = line(v, LIMITS_CHARS.email);
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : '';
  },
  message: (v: unknown) => text(v, LIMITS_CHARS.message),
  college: (v: unknown) => line(v, LIMITS_CHARS.college),
  leadType: (v: unknown, fallback: string) => line(v, LIMITS_CHARS.leadType) || fallback,
};

/** Spreadsheets run cells that start with = + - @ as formulas. A leading apostrophe makes them plain text. */
export function sheetSafe(v: string): string {
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
}

/**
 * Per-IP burst + daily limits, and a per-phone daily limit, for the public lead forms.
 * Returns a 429 response when over the limit.
 */
export async function formRateLimit(req: Request, phone: string): Promise<NextResponse | null> {
  const ip = clientIp(req);
  const [burst, day, perPhone] = await Promise.all([
    hit(LIMITS.formIpBurst, ip),
    hit(LIMITS.formIpDay, ip),
    phone ? hit(LIMITS.formPhoneDay, phone.replace(/\D/g, '').slice(-10)) : Promise.resolve(true),
  ]);
  if (burst && day && perPhone) return null;
  return NextResponse.json(
    { error: 'We already have your details. Our counsellor will call you soon, or reach us on WhatsApp.' },
    { status: 429 },
  );
}

export const MAX_BODY_BYTES = 20_000;

/** Reads a JSON body, refusing oversized or malformed requests. */
export async function readFormBody(req: Request): Promise<Record<string, unknown> | null> {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > MAX_BODY_BYTES) return null;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) return null;
    const body = JSON.parse(raw);
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}
