import { NextResponse } from 'next/server';
import { discardRecordDraft } from '@/lib/cms/records-store';
import { cmsErrorResponse } from '@/lib/cms/store';
import { decodeId, guardCollection } from '@/lib/cms/records-api';

export const dynamic = 'force-dynamic';

// POST -> drops the draft -> { ok, ...view }
export async function POST(_req: Request, { params }: { params: Promise<{ collection: string; id: string }> }) {
  const p = await params;
  const g = await guardCollection(p.collection);
  if (!g.ok) return g.response;
  try {
    return NextResponse.json({ ok: true, ...(await discardRecordDraft(g.def, decodeId(p.id))) });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
