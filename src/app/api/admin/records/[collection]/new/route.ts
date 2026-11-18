import { NextResponse } from 'next/server';
import { checkAdminAuth } from '@/lib/auth';
import { getCollectionDef } from '@/collections';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ collection: string }> };

function definitionOf(def: NonNullable<ReturnType<typeof getCollectionDef>>) {
  return { key: def.key, title: def.title, singular: def.singular, idField: def.idField, sections: def.sections };
}

/** GET -> { definition, blank }: everything the "Add new" screen needs (no database involved). */
export async function GET(_req: Request, { params }: Ctx) {
  const session = await checkAdminAuth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { collection } = await params;
  const def = getCollectionDef(collection);
  if (!def) return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });
  return NextResponse.json({ definition: definitionOf(def), blank: def.blank() });
}

/**
 * POST { data } -> { publicPath, title, errors }: derives the public URL, label and validation
 * messages of a record from its current form value (the editor uses it for the live preview and links).
 */
export async function POST(req: Request, { params }: Ctx) {
  const session = await checkAdminAuth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { collection } = await params;
  const def = getCollectionDef(collection);
  if (!def) return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });
  let body: { data?: unknown } | null = null;
  try {
    body = (await req.json()) as { data?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const data = body?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return NextResponse.json({ error: 'data must be an object' }, { status: 400 });
  }
  let publicPath: string | null = null;
  let title = '';
  let errors: Record<string, string> = {};
  try {
    publicPath = def.publicPath(data);
  } catch {
    publicPath = null;
  }
  try {
    title = def.titleOf(data);
  } catch {
    title = '';
  }
  try {
    errors = def.validate ? def.validate(data) : {};
  } catch {
    errors = {};
  }
  return NextResponse.json({ publicPath, title, errors });
}
