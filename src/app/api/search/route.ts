import { searchColleges } from '@/lib/queries/colleges';
import { searchMedicalColleges } from '@/lib/queries/medicalColleges';
import { NextRequest } from 'next/server';

// Search results depend on the query string, so this must never be prerendered
// or cached under the app-wide ISR default set in the root layout.
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q') ?? '';
    const type = req.nextUrl.searchParams.get('type') ?? 'all';

    if (q.length < 2) {
      return Response.json({ colleges: [], medicalColleges: [] });
    }

    const [eng, med] = await Promise.all([
      type !== 'medical' ? searchColleges(q) : Promise.resolve([]),
      type !== 'engineering' ? searchMedicalColleges(q) : Promise.resolve([]),
    ]);

    return Response.json({ colleges: eng, medicalColleges: med });
  } catch (error) {
    console.error('Search API error:', error);
    return Response.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
