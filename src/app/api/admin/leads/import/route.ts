import { NextResponse } from 'next/server';
import { cmsErrorResponse } from '@/lib/cms/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { leadsError } from '@/lib/leads/errors';
import { leadsGuard } from '@/lib/leads/guard';
import { parseCsv } from '@/lib/leads/sheet-parser';
import { describeResult, importTabs } from '@/lib/leads/sync-service';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_BYTES = 10 * 1024 * 1024;

// POST multipart { file } or JSON { csv } -> merges rows into leads (matching existing ones, no duplicates)
export async function POST(req: Request) {
  const denied = await leadsGuard('leads:admin');
  if (denied) return denied;
  if (!isSupabaseConfigured) return NextResponse.json({ error: 'Supabase is not configured' }, { status: 503 });

  let csv = '';
  let name = 'CSV import';
  try {
    if ((req.headers.get('content-type') || '').includes('multipart/form-data')) {
      const file = (await req.formData()).get('file');
      if (!(file instanceof Blob)) return NextResponse.json({ error: 'No file provided' }, { status: 400 });
      if (file.size > MAX_BYTES) return NextResponse.json({ error: 'The file is larger than 10 MB' }, { status: 413 });
      csv = await file.text();
      if ('name' in file && typeof file.name === 'string') name = file.name;
    } else {
      const body = await req.json().catch(() => ({}));
      csv = typeof body?.csv === 'string' ? body.csv : '';
    }
  } catch {
    return NextResponse.json({ error: 'Could not read the upload' }, { status: 400 });
  }
  if (!csv.trim()) return NextResponse.json({ error: 'The CSV is empty' }, { status: 400 });

  try {
    const outcome = await importTabs('csv-file', [{ name, rows: parseCsv(csv) }]);
    if (outcome.status === 'busy') return NextResponse.json({ error: 'A sync is running. Try again in a minute.' }, { status: 409 });
    if (outcome.status !== 'ok') return NextResponse.json({ error: 'Import failed' }, { status: 500 });
    if (outcome.result.rowsRead === 0) {
      return NextResponse.json({ error: 'No lead rows found. The file needs a header row with a phone column.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true, result: outcome.result, message: `Imported: ${describeResult(outcome.result)}.` });
  } catch (err) {
    if (err instanceof Error && !('status' in err)) return NextResponse.json({ error: err.message }, { status: 500 });
    return cmsErrorResponse(leadsError(err));
  }
}
