import { NextResponse } from 'next/server';
import { setRecordStatus } from '@/lib/cms/records-store';
import { cmsErrorResponse } from '@/lib/cms/store';
import { badBody, decodeId, guardCollection, readJson } from '@/lib/cms/records-api';

export const dynamic = 'force-dynamic';

// POST { status: 'published' | 'hidden' } -> { ok, ...view }
export async function POST(req: Request, { params }: { params: Promise<{ collection: string; id: string }> }) {
  const p = await params;
  const g = await guardCollection(p.collection);
  if (!g.ok) return g.response;
  const body = await readJson(req);
  if (!body) return badBody();
  try {
    return NextResponse.json({ ok: true, ...(await setRecordStatus(g.def, decodeId(p.id), body.status, g.user)) });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
