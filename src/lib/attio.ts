import type { ContactFormData } from '@/lib/google-sheets';
import { formatLeadAttribution } from '@/lib/leads/attribution';

interface AttioRecordResponse {
    data?: {
        id?: {
            record_id?: string;
        };
    };
    error?: string;
    message?: string;
}

function extractField(text: string | undefined, key: string): string {
    if (!text) return '';
    const regex = new RegExp(`^${key}:\\s*(.+)$`, 'im');
    const match = text.match(regex);
    return match ? match[1].trim() : '';
}

/**
 * Pushes a new or existing lead to Attio CRM (People object).
 * Maps all lead fields into dedicated Attio attributes matching the Excel structure:
 * - Full Name, Phone (+91), Email
 * - Lead Type, Target College, Course / Branch, Exam / Academic Status, City, Submission Date
 * - Attaches rich markdown Activity Note with the inquiry details
 */
export async function pushLeadToAttio(data: ContactFormData): Promise<{ success: boolean; recordId?: string; error?: string }> {
    const apiKey = process.env.ATTIO_API_KEY;

    if (!apiKey) {
        // Gracefully skip if user hasn't set their API key yet
        return { success: false, error: 'ATTIO_API_KEY not configured' };
    }

    try {
        const first = (data.firstName || '').trim();
        const last = (data.lastName || '').trim();
        const fullName = [first, last].filter(Boolean).join(' ') || 'Student Lead';

        // Format Indian phone number for Attio (+91XXXXXXXXXX)
        const rawDigits = data.phone.replace(/\D/g, '');
        const cleanDigits = rawDigits.length === 12 && rawDigits.startsWith('91')
            ? rawDigits.slice(2)
            : rawDigits.length === 11 && rawDigits.startsWith('0')
                ? rawDigits.slice(1)
                : rawDigits;
        const formattedPhone = cleanDigits.length === 10 ? `+91${cleanDigits}` : data.phone;

        // Extract structured lead attributes (matching Google Sheet / Excel columns)
        const college = data.interestedCollege || extractField(data.message, 'Campus') || extractField(data.message, 'College') || '';
        const course = extractField(data.message, 'Course/Branch') || extractField(data.message, 'Course') || '';
        const examStatus = extractField(data.message, 'Status/Exam') || extractField(data.message, 'Exam') || extractField(data.message, 'Status') || '';
        const city = extractField(data.message, 'City') || '';
        const leadType = data.leadType || 'Website Enquiry';
        const submittedDate = data.submittedAt || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

        // Build Attio Person values payload
        const values: Record<string, unknown> = {
            name: [
                {
                    first_name: first || fullName,
                    last_name: last,
                    full_name: fullName,
                },
            ],
            phone_numbers: [
                {
                    original_phone_number: formattedPhone,
                    country_code: 'IN',
                },
            ],
            lead_type: leadType,
            submission_date: submittedDate,
            status: 'New Lead',
            called: false,
            called_7: false,
            followed_up: false,
        };

        if (college) {
            values.target_college = college;
        }
        if (course) {
            values.course_branch = course;
        }
        if (examStatus) {
            values.exam_status = examStatus;
        }
        if (city) {
            values.city = city;
        }

        if (data.email && data.email.includes('@')) {
            values.email_addresses = [data.email.trim().toLowerCase()];
        }

        // Set lead summary in the description attribute
        const descriptionLines = [
            `Lead Type: ${leadType}`,
            college ? `Target College: ${college}` : '',
            course ? `Course / Branch: ${course}` : '',
            examStatus ? `Status: ${examStatus}` : '',
            city ? `City: ${city}` : '',
            data.message ? `Details:\n${data.message}` : '',
            `Submitted: ${submittedDate}`,
            ...formatLeadAttribution(data.utm, data.sourcePage),
        ].filter(Boolean).join('\n\n');

        values.description = descriptionLines;

        // Upsert person record in Attio matched by phone_numbers
        const response = await fetch(
            'https://api.attio.com/v2/objects/people/records?matching_attribute=phone_numbers',
            {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    data: {
                        values,
                    },
                }),
            }
        );

        if (!response.ok) {
            const errText = await response.text();
            console.error('Attio CRM API error:', response.status, errText);
            return { success: false, error: `Attio API responded with ${response.status}: ${errText}` };
        }

        const resData: AttioRecordResponse = await response.json();
        const recordId = resData.data?.id?.record_id;

        // Optionally attach an enquiry Note to the Person record for rich timeline visibility
        if (recordId && (data.message || college)) {
            try {
                const noteContent = [
                    `### Admission Enquiry: ${college || leadType}`,
                    `**Student:** ${fullName}`,
                    `**Mobile:** ${formattedPhone}`,
                    data.email ? `**Email:** ${data.email}` : '',
                    college ? `**Target College:** ${college}` : '',
                    course ? `**Course:** ${course}` : '',
                    examStatus ? `**Exam / Status:** ${examStatus}` : '',
                    city ? `**City:** ${city}` : '',
                    data.message ? `\n**Full Form Message:**\n${data.message}` : '',
                    `\n*Submitted at: ${submittedDate}*`,
                ].filter(Boolean).join('\n');

                await fetch('https://api.attio.com/v2/notes', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        data: {
                            parent_object: 'people',
                            parent_record_id: recordId,
                            title: `Admission Enquiry: ${college || leadType}`,
                            format: 'markdown',
                            content: noteContent,
                        },
                    }),
                });
            } catch (noteErr) {
                console.warn('Failed to append note to Attio record:', noteErr);
            }
        }

        return { success: true, recordId };
    } catch (err) {
        console.error('pushLeadToAttio unexpected failure:', err);
        return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
}
