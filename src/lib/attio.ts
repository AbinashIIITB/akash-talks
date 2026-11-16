import type { ContactFormData } from '@/lib/google-sheets';

interface AttioRecordResponse {
    data?: {
        id?: {
            record_id?: string;
        };
    };
    error?: string;
    message?: string;
}

/**
 * Pushes a new or existing lead to Attio CRM (People object).
 * Attio free plan allows up to 3 users and 50,000 records with full API access.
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
        };

        if (data.email && data.email.includes('@')) {
            values.email_addresses = [data.email.trim().toLowerCase()];
        }

        // Set lead summary in the description attribute
        const descriptionLines = [
            `Lead Type: ${data.leadType || 'Website Enquiry'}`,
            data.interestedCollege ? `Target College: ${data.interestedCollege}` : '',
            data.message ? `Details:\n${data.message}` : '',
            `Submitted: ${data.submittedAt || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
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
        if (recordId && (data.message || data.interestedCollege)) {
            try {
                const noteContent = [
                    `**Lead Type:** ${data.leadType || 'Website Enquiry'}`,
                    data.interestedCollege ? `**Target College:** ${data.interestedCollege}` : '',
                    `**Mobile:** ${formattedPhone}`,
                    data.email ? `**Email:** ${data.email}` : '',
                    data.message ? `\n**Student Inquiry / Academic Details:**\n${data.message}` : '',
                    `\n*Submitted at: ${data.submittedAt}*`,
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
                            title: `Admission Enquiry: ${data.interestedCollege || data.leadType || 'Lead'}`,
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
