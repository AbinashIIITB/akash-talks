// Shared helpers for the /api/admin/records/** route handlers.
import { NextResponse } from 'next/server';
import { checkAdminAuth } from '@/lib/auth';
import { getCollectionDef } from '@/collections';
import type { CollectionDefinition } from './records-types';
import { userFromSession } from './store';

type Guarded = { ok: true; user: string; def: CollectionDefinition } | { ok: false; response: NextResponse };

/** Auth + collection lookup. 401 when not signed in, 404 for an unknown collection. */
export async function guardCollection(collection: string): Promise<Guarded> {
  const session = await checkAdminAuth();
  if (!session) return { ok: false, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  const def = getCollectionDef(collection);
  if (!def) return { ok: false, response: NextResponse.json({ error: 'Unknown collection' }, { status: 404 }) };
  return { ok: true, user: userFromSession(session), def };
}

/** Route params may arrive percent-encoded (article ids contain slashes: %2Fguides%2Ffoo). */
export function decodeId(raw: string): string {
  if (!raw.includes('%')) return raw;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export const badBody = () => NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
export const notFound = (what = 'Record') => NextResponse.json({ error: `${what} not found` }, { status: 404 });
