import { NextResponse } from 'next/server';
import { getRecordView, saveRecord } from '@/lib/cms/records-store';
import { cmsErrorResponse } from '@/lib/cms/store';
import { badBody, decodeId, guardCollection, notFound, readJson } from '@/lib/cms/records-api';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ collection: string; id: string }> };

// GET -> { definition:{key,title,singular,idField,sections}, bundled, row, merged, mergedDraft, isNew }
export async function GET(_req: Request, { params }: Ctx) {
  const p = await params;
  const g = await guardCollection(p.collection);
  if (!g.ok) return g.response;
  const id = decodeId(p.id);
  try {
    const { view, unavailable } = await getRecordView(g.def, id);
    if (!view) return notFound(g.def.singular);
    const { key, title, singular, idField, sections } = g.def;
    return NextResponse.json({
      definition: { key, title, singular, idField, sections },
      bundled: view.bundled,
      row: view.row,
      merged: view.merged,
      mergedDraft: view.mergedDraft,
      isNew: view.isNew,
      ...(unavailable ? { tableMissing: true, warning: unavailable } : {}),
    });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}

// PUT { data, mode: 'draft' | 'publish' } (data = the full record; only the diff vs bundled is stored)
//   -> { ok, id, bundled, row, merged, mergedDraft, isNew }; 422 { error, fields } when publishing an invalid record
export async function PUT(req: Request, { params }: Ctx) {
  const p = await params;
  const g = await guardCollection(p.collection);
  if (!g.ok) return g.response;
  const body = await readJson(req);
  if (!body) return badBody();
  if (body.mode !== 'draft' && body.mode !== 'publish') {
    return NextResponse.json({ error: "mode must be 'draft' or 'publish'" }, { status: 400 });
  }
  try {
    const view = await saveRecord(g.def, decodeId(p.id), body.data, body.mode, g.user);
    return NextResponse.json({ ok: true, ...view });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
