import { NextResponse } from 'next/server';
import { listRecordVersions } from '@/lib/cms/records-store';
import { cmsErrorResponse } from '@/lib/cms/store';
import { decodeId, guardCollection } from '@/lib/cms/records-api';

export const dynamic = 'force-dynamic';

// GET -> { versions: { id, created_at, created_by }[] } (latest 50, newest first)
export async function GET(_req: Request, { params }: { params: Promise<{ collection: string; id: string }> }) {
  const p = await params;
  const g = await guardCollection(p.collection);
  if (!g.ok) return g.response;
  try {
    return NextResponse.json({ versions: await listRecordVersions(g.def, decodeId(p.id)) });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
