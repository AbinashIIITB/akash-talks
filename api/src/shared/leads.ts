import type { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { appendToGoogleSheet } from '../../../src/lib/google-sheets';
import { sendEmailNotification, sendTelegramNotification } from '../../../src/lib/notifications';
import { insertContactSubmission } from '../../../src/lib/queries/contact';

export interface LeadFormData {
  leadType: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  message: string;
  interestedCollege: string;
  submittedAt: string;
}

const json = (status: number, body: unknown): HttpResponseInit => ({
  status,
  jsonBody: body,
});

export const nowInIST = () =>
  new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

/**
 * Fan a lead out to Google Sheets, email, Telegram and Postgres.
 *
 * Preserves the behaviour of the former Next.js route handlers exactly:
 * every sink is attempted regardless of the others failing, failures are
 * logged rather than surfaced, and the request only fails if BOTH durable
 * stores (Sheets and Postgres) rejected — the notification channels are
 * best-effort and must never cost a lead.
 */
export async function deliverLead(
  formData: LeadFormData,
  context: InvocationContext,
): Promise<HttpResponseInit> {
  const results = await Promise.allSettled([
    appendToGoogleSheet(formData),
    sendEmailNotification(formData),
    sendTelegramNotification(formData),
    insertContactSubmission({
      name: `${formData.firstName} ${formData.lastName}`.trim(),
      email: formData.email,
      phone: formData.phone,
      message: formData.message,
      collegeInterest: formData.interestedCollege,
    }),
  ]);

  const sinks = ['Google Sheets', 'Email', 'Telegram', 'PostgreSQL'];
  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      context.error(`${sinks[i]} operation failed:`, result.reason);
    }
  });

  if (results[0].status === 'rejected' && results[3].status === 'rejected') {
    return json(500, { error: 'Failed to save your submission. Please try again.' });
  }

  return json(200, { message: 'Thank you! We will contact you soon.' });
}

export async function readJsonBody(
  request: HttpRequest,
): Promise<Record<string, any> | null> {
  try {
    return (await request.json()) as Record<string, any>;
  } catch {
    return null;
  }
}

export { json };
