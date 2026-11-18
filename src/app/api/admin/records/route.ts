import { NextResponse } from 'next/server';
import { checkAdminAuth } from '@/lib/auth';
import { collectionSummaries } from '@/lib/cms/records-store';
import { cmsErrorResponse } from '@/lib/cms/store';

export const dynamic = 'force-dynamic';

// GET -> { collections: { key, title, singular, count, edited }[] }  (+ tableMissing/warning when the DB is not connected)
export async function GET() {
  if (!(await checkAdminAuth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { collections, unavailable } = await collectionSummaries();
    return NextResponse.json(unavailable ? { collections, dbConnected: false, tableMissing: true, warning: unavailable } : { collections, dbConnected: true });
  } catch (err) {
    return cmsErrorResponse(err);
  }
}
