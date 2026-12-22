import { NextRequest, NextResponse, after } from 'next/server';
import { randomUUID } from 'crypto';
import { appendToGoogleSheet } from '@/lib/google-sheets';
import { sendEmailNotification, sendTelegramNotification } from '@/lib/notifications';
import { pushLeadToZoho } from '@/lib/zoho-crm';
import { pushLeadToAttio } from '@/lib/attio';
import { validateIndianMobile } from '@/lib/validation';
import { markLeadSheetState, saveLeadToSupabase } from '@/lib/cms/leads-store';
import { clean, formRateLimit, readFormBody } from '@/lib/leads/form-input';
import { extractLeadAttribution, extractLeadSourcePage } from '@/lib/leads/attribution';
import { formatEnquiryPayload } from '@/lib/enquiry-courses';

export async function POST(request: NextRequest) {
    try {
        const body = await readFormBody(request);
        if (!body) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

        const enquiryPayload = body.formType === 'iem_programme_enquiry'
            ? formatEnquiryPayload({ course: body.course, exam: body.exam, message: body.message })
            : null;
        if (body.formType === 'iem_programme_enquiry' && !enquiryPayload) {
            return NextResponse.json({ error: 'Please select a valid course' }, { status: 400 });
        }

        // Validate required fields
        const firstName = clean.name(body.firstName);
        const phone = typeof body.phone === 'string' ? body.phone.slice(0, 20) : '';

        const limited = await formRateLimit(request, phone);
        if (limited) return limited;

        if (!firstName || !phone) {
            return NextResponse.json(
                { error: 'First name and phone number are required' },
                { status: 400 }
            );
        }

        const phoneValidation = validateIndianMobile(phone);
        if (!phoneValidation.isValid) {
            return NextResponse.json(
                { error: phoneValidation.error || 'Please provide a valid 10-digit Indian mobile number' },
                { status: 400 }
            );
        }

        // One id + instant for the sheet row and the admin row, so the sheet sync matches them exactly.
        const leadId = randomUUID();
        const submittedAt = new Date();

        const formData = {
            leadId,
            leadType: clean.leadType(enquiryPayload?.leadType ?? body.leadType, 'Contact Us'),
            firstName,
            lastName: clean.name(body.lastName),
            phone: phoneValidation.cleanPhone || phone,
            email: clean.email(body.email),
            message: clean.message(enquiryPayload?.message ?? body.message),
            interestedCollege: clean.college(body.interestedCollege),
            sourcePage: extractLeadSourcePage(request, body),
            utm: extractLeadAttribution(request, body),
            submittedAt: submittedAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        };

        // Run all operations in parallel for faster response
        const results = await Promise.allSettled([
            appendToGoogleSheet(formData),
            sendEmailNotification(formData),
            sendTelegramNotification(formData),
            pushLeadToZoho(formData),
            pushLeadToAttio(formData),
            saveLeadToSupabase(formData, request, body, { id: leadId, createdAt: submittedAt }),
        ]);

        // The form succeeds when at least one primary store accepts the lead.
        results.forEach((result, index) => {
            if (result.status === 'rejected') {
                const operations = ['Google Sheets', 'Email', 'Telegram', 'Zoho CRM', 'Attio CRM', 'Supabase leads'];
                console.error(`${operations[index]} operation failed:`, result.reason);
            }
        });

        // Verify at least one primary storage sink (Google Sheets or Supabase) captured the lead
        const sheetOk = results[0].status === 'fulfilled';
        const supabaseOk = results[5].status === 'fulfilled' && results[5].value === true;
        if (supabaseOk) after(() => markLeadSheetState(leadId, sheetOk));
        if (!sheetOk && !supabaseOk) {
            return NextResponse.json(
                { error: 'Failed to save your submission. Please try again.' },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { message: 'Thank you! We will contact you soon.', leadId },
            { status: 200 }
        );

    } catch (error) {
        console.error('Contact form error:', error);
        return NextResponse.json(
            { error: 'An unexpected error occurred. Please try again.' },
            { status: 500 }
        );
    }
}
