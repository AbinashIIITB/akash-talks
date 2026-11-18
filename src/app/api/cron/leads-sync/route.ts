// Scheduled Google Sheet -> leads sync. Call with "Authorization: Bearer <CRON_SECRET>"
// (Vercel Cron sends this header automatically; .github/workflows/leads-sync.yml calls it every 30 minutes).
import { NextResponse } from 'next/server';
import { isCronAuthorized } from '@/lib/security/cron-auth';
import { leadsError } from '@/lib/leads/errors';
import { SheetSourceError } from '@/lib/leads/sheet-source';
import { describeResult, syncFromSheet } from '@/lib/leads/sync-service';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

async function handle(req: Request) {
  if (!isCronAuthorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const outcome = await syncFromSheet('cron');
    if (outcome.status === 'ok') return NextResponse.json({ ok: true, message: describeResult(outcome.result), result: outcome.result });
    if (outcome.status === 'not-configured') return NextResponse.json({ ok: false, error: outcome.reason }, { status: 400 });
    return NextResponse.json({ ok: true, status: outcome.status });
  } catch (err) {
    const message =
      err instanceof SheetSourceError ? err.message : err instanceof Error && !('status' in err) ? err.message : leadsError(err).message;
    console.error('[cron/leads-sync]', message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
