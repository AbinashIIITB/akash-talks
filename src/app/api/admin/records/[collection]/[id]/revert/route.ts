import { NextResponse } from 'next/server';
import { revertRecord } from '@/lib/cms/records-store';
import { cmsErrorResponse } from '@/lib/cms/store';
import { decodeId, guardCollection } from '@/lib/cms/records-api';

export const dynamic = 'force-dynamic';

// POST -> deletes the stored row: a bundled record goes back to today's content, a new record is deleted.
//   -> { ok, deleted, view }  (view is null when a new record was deleted)
export async function POST(_req: Request, { params }: { params: Promise<{ collection: string; id: string }> }) {
  const p = await params;
  const g = await guardCollection(p.collection);
  if (!g.ok) return g.response;
  try {
    const { deleted, view } = await revertRecord(g.def, decodeId(p.id));
    return NextResponse.json({ ok: true, deleted, ...(view ?? {}) });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
