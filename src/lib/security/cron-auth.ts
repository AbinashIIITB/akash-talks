import { createHash, timingSafeEqual } from 'crypto';

/** True when the request carries "Authorization: Bearer <CRON_SECRET>". Fails closed when the secret is unset. */
export function isCronAuthorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET || '';
  if (!secret) return false;
  const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return timingSafeEqual(createHash('sha256').update(got).digest(), createHash('sha256').update(secret).digest());
}
