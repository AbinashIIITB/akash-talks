// Scheduled article writer. "Authorization: Bearer <CRON_SECRET>"; called every 30 minutes by
// .github/workflows/content-engine.yml (or Vercel Cron). Respects the on/off switch and the daily cap.
import { NextResponse } from 'next/server';
import { isCronAuthorized } from '@/lib/security/cron-auth';
import { runEngine } from '@/lib/engine/publisher';

export const dynamic = 'force-dynamic';
export const maxDuration = 180;

async function handle(req: Request) {
  if (!isCronAuthorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const r = await runEngine();
    return NextResponse.json({
      ok: true,
      published: r.published.length,
      held: r.held.length,
      failed: r.failed.length,
      ...(r.skippedReason ? { skipped: r.skippedReason } : {}),
    });
  } catch (err) {
    console.error('[cron/content-publish]', err);
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Run failed' }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
