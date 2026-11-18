import { NextResponse } from 'next/server';
import { restoreRecordVersion } from '@/lib/cms/records-store';
import { cmsErrorResponse } from '@/lib/cms/store';
import { decodeId, guardCollection } from '@/lib/cms/records-api';

export const dynamic = 'force-dynamic';

// POST -> copies the version into the draft (does not publish) -> { ok, ...view }
export async function POST(_req: Request, { params }: { params: Promise<{ collection: string; id: string; vid: string }> }) {
  const p = await params;
  const g = await guardCollection(p.collection);
  if (!g.ok) return g.response;
  const versionId = Number(p.vid);
  if (!Number.isInteger(versionId) || versionId <= 0) {
    return NextResponse.json({ error: 'Invalid version id' }, { status: 400 });
  }
  try {
    return NextResponse.json({ ok: true, ...(await restoreRecordVersion(g.def, decodeId(p.id), versionId, g.user)) });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
