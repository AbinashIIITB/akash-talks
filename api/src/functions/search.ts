import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { searchColleges } from '../../../src/lib/queries/colleges';
import { searchMedicalColleges } from '../../../src/lib/queries/medicalColleges';

// Ported from src/app/api/search/route.ts. The client (src/hooks/useSearch.ts)
// calls /api/search?q=&type=, so the contract is preserved exactly.
async function search(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  try {
    const q = request.query.get('q') ?? '';
    const type = request.query.get('type') ?? 'all';

    if (q.length < 2) {
      return { status: 200, jsonBody: { colleges: [], medicalColleges: [] } };
    }

    const [eng, med] = await Promise.all([
      type !== 'medical' ? searchColleges(q) : Promise.resolve([]),
      type !== 'engineering' ? searchMedicalColleges(q) : Promise.resolve([]),
    ]);

    return { status: 200, jsonBody: { colleges: eng, medicalColleges: med } };
  } catch (error) {
    context.error('Search API error:', error);
    return { status: 500, jsonBody: { error: 'Internal Server Error' } };
  }
}

app.http('search', {
  route: 'search',
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: search,
});
