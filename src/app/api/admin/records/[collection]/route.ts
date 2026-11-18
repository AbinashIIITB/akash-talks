import { NextResponse } from 'next/server';
import { createRecord, listRecordItems } from '@/lib/cms/records-store';
import { cmsErrorResponse } from '@/lib/cms/store';
import { badBody, guardCollection, readJson } from '@/lib/cms/records-api';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ collection: string }> };

// GET ?q=&page=&size=&sort=updated&filter=all|published|edited|drafts|hidden|new | '/guides' (path root) | <category/type/stream/state value>
//   -> { items: { id, title, subtitle, publicPath, status, edited, hasDraft, isNew, updated_at }[], total }
export async function GET(req: Request, { params }: Ctx) {
  const g = await guardCollection((await params).collection);
  if (!g.ok) return g.response;
  const sp = new URL(req.url).searchParams;
  try {
    const { items, total, unavailable } = await listRecordItems(g.def, {
      q: sp.get('q') ?? '',
      page: Number(sp.get('page') ?? 1),
      size: Number(sp.get('size') ?? 50),
      filter: sp.get('filter') ?? 'all',
      sort: sp.get('sort') ?? '',
    });
    return NextResponse.json(
      unavailable
        ? { items, total, dbConnected: false, tableMissing: true, warning: unavailable }
        : { items, total, dbConnected: true },
    );
  } catch (err) {
    return cmsErrorResponse(err);
  }
}

// POST { data, publish? } -> creates a new record (id = data[idField]); saved as a draft unless publish === true. 409 if the id exists.
export async function POST(req: Request, { params }: Ctx) {
  const g = await guardCollection((await params).collection);
  if (!g.ok) return g.response;
  const body = await readJson(req);
  if (!body) return badBody();
  try {
    const view = await createRecord(g.def, body.data, g.user, body.publish === true);
    return NextResponse.json({ ok: true, ...view }, { status: 201 });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
