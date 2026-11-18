// Fixed-window rate limiting stored in Postgres (rate_limit_hit), shared by every server instance.
// If the database can't be reached it falls back to a per-instance memory window, so limits never switch off.
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export interface Limit {
  /** Bucket name, e.g. "login-ip". */
  name: string;
  max: number;
  windowSeconds: number;
}

export const LIMITS = {
  loginIp: { name: 'login-ip', max: 10, windowSeconds: 15 * 60 },
  loginAccount: { name: 'login-acct', max: 8, windowSeconds: 15 * 60 },
  leadsUnlockIp: { name: 'leads-unlock-ip', max: 5, windowSeconds: 15 * 60 },
  inviteIp: { name: 'invite-ip', max: 10, windowSeconds: 15 * 60 },
  formIpBurst: { name: 'form-ip-10m', max: 5, windowSeconds: 10 * 60 },
  formIpDay: { name: 'form-ip-day', max: 20, windowSeconds: 24 * 60 * 60 },
  formPhoneDay: { name: 'form-phone-day', max: 4, windowSeconds: 24 * 60 * 60 },
} satisfies Record<string, Limit>;

const memory = new Map<string, { start: number; hits: number }>();

function memoryHit(key: string, limit: Limit): boolean {
  const now = Date.now();
  const e = memory.get(key);
  if (!e || now - e.start > limit.windowSeconds * 1000) {
    if (memory.size > 5000) memory.clear();
    memory.set(key, { start: now, hits: 1 });
    return true;
  }
  e.hits += 1;
  return e.hits <= limit.max;
}

const keyOf = (limit: Limit, subject: string) => `${limit.name}:${subject.toLowerCase().slice(0, 200)}`;

/** Counts one attempt. Returns false when the caller is over the limit. */
export async function hit(limit: Limit, subject: string): Promise<boolean> {
  const key = keyOf(limit, subject);
  if (isSupabaseConfigured) {
    const { data, error } = await supabaseAdmin.rpc('rate_limit_hit', {
      p_key: key,
      p_limit: limit.max,
      p_window_seconds: limit.windowSeconds,
    });
    if (!error && typeof data === 'boolean') {
      if (Math.random() < 0.01) void supabaseAdmin.rpc('rate_limit_prune');
      return data;
    }
  }
  return memoryHit(key, limit);
}

export async function reset(limit: Limit, subject: string): Promise<void> {
  const key = keyOf(limit, subject);
  memory.delete(key);
  if (isSupabaseConfigured) await supabaseAdmin.rpc('rate_limit_reset', { p_key: key });
}

/** Client IP. On Vercel x-real-ip / x-forwarded-for are set by the edge, so they can't be spoofed. */
export function clientIp(req: Request): string {
  return req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}
