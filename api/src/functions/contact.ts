import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { deliverLead, readJsonBody, json, nowInIST } from '../shared/leads';

// Ported from src/app/api/contact/route.ts. Field handling is unchanged so the
// existing client callers (ContactPageClient, OpeningFormDialog, the counselling
// dialogs) keep working against /api/contact without modification.
async function contact(
  request: HttpRequest,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  try {
    const body = await readJsonBody(request);
    if (!body) return json(400, { error: 'Invalid JSON body' });

    const { firstName, phone } = body;
    if (!firstName || !phone) {
      return json(400, { error: 'First name and phone number are required' });
    }

    return await deliverLead(
      {
        leadType: body.leadType || 'Contact Us',
        firstName: body.firstName,
        lastName: body.lastName || '',
        phone: body.phone,
        email: body.email || '',
        message: body.message || '',
        interestedCollege: body.interestedCollege || '',
        submittedAt: nowInIST(),
      },
      context,
    );
  } catch (error) {
    context.error('Contact form error:', error);
    return json(500, { error: 'An unexpected error occurred. Please try again.' });
  }
}

app.http('contact', {
  route: 'contact',
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: contact,
});
