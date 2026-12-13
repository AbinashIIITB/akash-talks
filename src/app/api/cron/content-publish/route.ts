// Scheduled article writer. "Authorization: Bearer <CRON_SECRET>"; called every 30 minutes by
// .github/workflows/content-engine.yml (or Vercel Cron). Respects the on/off switch and the daily cap.
import { NextResponse } from 'next/server';
import { isCronAuthorized } from '@/lib/security/cron-auth';
import {daily, growthEnabled, locked, prepareQueue} from '@/lib/growth/run';
import {loadSettings,runEngine} from '@/lib/engine/publisher';

export const dynamic = 'force-dynamic';
export const maxDuration = 180;

async function handle(req: Request) {
  if (!isCronAuthorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const r = growthEnabled()?await locked('writer',async()=>{
      const report=await daily();
      const settings=await loadSettings();
      if(settings.enabled)await prepareQueue(report);
      return {...await runEngine(),growth:report?.complete?'ready':'partial'};
    }):await runEngine();
    if(!r)return NextResponse.json({ok:true,published:0,held:0,failed:0,skipped:'Another writer is active.'});
    return NextResponse.json({
      ok: true,
      ...('growth' in r?{growth:r.growth}:{}),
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
