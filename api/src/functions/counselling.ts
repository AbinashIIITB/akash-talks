import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { deliverLead, readJsonBody, json, nowInIST } from '../shared/leads';

// Ported from src/app/api/counselling/route.ts. Differs from /api/contact only
// in that the client sends a single `fullName` field and the lead type is fixed.
async function counselling(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  try {
    const body = await readJsonBody(request);
    if (!body) return json(400, { error: 'Invalid JSON body' });

    const { fullName, phone } = body;
    if (!fullName || !phone) {
      return json(400, { error: 'Full name and phone number are required' });
    }

    const nameParts = String(fullName).trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    return await deliverLead(
      {
        leadType: 'Free Counselling',
        firstName,
        lastName,
        phone,
        email: '',
        message: '',
        interestedCollege: '',
        submittedAt: nowInIST(),
      },
      context,
    );
  } catch (error) {
    context.error('Counselling form error:', error);
    return json(500, { error: 'An unexpected error occurred. Please try again.' });
  }
}

app.http('counselling', {
  route: 'counselling',
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: counselling,
});
