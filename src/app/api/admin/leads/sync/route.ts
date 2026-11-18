import { NextResponse } from 'next/server';
import { cmsErrorResponse } from '@/lib/cms/store';
import { leadsError } from '@/lib/leads/errors';
import { leadsGuard, readJson } from '@/lib/leads/guard';
import { pushLeadToSheet, pushMissingToSheet } from '@/lib/leads/sheet-push';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// POST { id, force? } -> push one lead to the Google Sheet (409 if it is already there, unless force)
// POST { missing: true } -> push every lead flagged "never reached the sheet" (100 per call)
export async function POST(req: Request) {
  const denied = await leadsGuard('leads:admin');
  if (denied) return denied;
  const body = await readJson<{ id: string; force: boolean; missing: boolean }>(req);
  try {
    if (typeof body.id === 'string' && body.id) {
      await pushLeadToSheet(body.id, body.force === true);
      return NextResponse.json({ ok: true, message: 'Lead added to the Google Sheet.' });
    }
    if (body.missing) {
      const r = await pushMissingToSheet();
      const message =
        r.pushed === 0 && r.failed === 0
          ? 'Every lead is already in the Google Sheet.'
          : `Added ${r.pushed} lead${r.pushed === 1 ? '' : 's'} to the Google Sheet${r.failed ? `, ${r.failed} failed` : ''}${r.remaining ? '. More remain: run it again.' : '.'}`;
      return NextResponse.json({ ok: r.failed === 0, ...r, message });
    }
    return NextResponse.json({ error: 'Send { id } or { missing: true }' }, { status: 400 });
  } catch (err) {
    if (err instanceof Error && !('status' in err)) return NextResponse.json({ error: err.message }, { status: 502 });
    return cmsErrorResponse(leadsError(err));
  }
}
