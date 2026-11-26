import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { sheetSafe } from '@/lib/leads/form-input';
import type { LeadAttribution } from '@/lib/leads/attribution';

export interface ContactFormData {
    /** Admin lead id. Written to a "Lead ID" column when the sheet has one, so syncs match exactly. */
    leadId?: string;
    leadType?: string;
    firstName: string;
    lastName?: string;
    phone: string;
    email?: string;
    message?: string;
    interestedCollege?: string;
    sourcePage?: string;
    utm?: LeadAttribution;
    submittedAt: string;
}

/**
 * Appends a new row to the Google Sheet with contact form data.
 * Supports:
 * 1. GOOGLE_SHEETS_WEBHOOK_URL (Google Apps Script Webhook)
 * 2. GOOGLE_SERVICE_ACCOUNT_EMAIL + GOOGLE_PRIVATE_KEY + GOOGLE_SHEET_ID (Google Cloud Service Account)
 */
export async function appendToGoogleSheet(data: ContactFormData): Promise<void> {
    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    
    // Prefix phone with single quote to prevent Google Sheets from interpreting numbers as formulas or dropping leading zeroes
    const safePhone = data.phone.startsWith('+') ? `'${data.phone}` : data.phone;
    const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ').trim() || data.firstName;

    // 1. Preferred modern method: Google Apps Script Webhook
    if (webhookUrl) {
        console.log('Syncing lead to Google Sheet via webhook...');
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);

            // Apps Script appendRow runs "=..." cells as formulas: every user-typed value is neutralised.
            const payload = {
                leadId: data.leadId || '',
                leadType: sheetSafe(data.leadType || 'Contact Us'),
                firstName: sheetSafe(data.firstName),
                lastName: sheetSafe(data.lastName || ''),
                fullName: sheetSafe(fullName),
                name: sheetSafe(fullName),
                phone: safePhone,
                email: sheetSafe(data.email || ''),
                message: sheetSafe(data.message || ''),
                interestedCollege: sheetSafe(data.interestedCollege || ''),
                sourcePage: sheetSafe(data.sourcePage || ''),
                utm: sheetSafe(JSON.stringify(data.utm || {})),
                submittedAt: data.submittedAt || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
                date: data.submittedAt || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
            };

            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal,
            }).finally(() => clearTimeout(timeoutId));

            if (!response.ok) {
                throw new Error(`Google Sheets webhook failed with status ${response.status}`);
            }
            const receipt = await response.json();
            if (receipt?.ok !== true) {
                throw new Error('Google Sheets webhook did not confirm the lead was saved');
            }

            console.log('Successfully synced lead to Google Sheet via webhook');
            return;
        } catch (webhookError) {
            console.error('Google Sheets webhook error:', webhookError);
            throw webhookError;
        }
    }

    // 2. Fallback: Google Cloud Service Account direct API
    const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const sheetId = process.env.GOOGLE_SHEET_ID;
    const rawKey = process.env.GOOGLE_PRIVATE_KEY || '';
    const privateKey = rawKey.split(String.raw`\n`).join('\n');

    if (!serviceAccountEmail || !privateKey || !sheetId) {
        console.error('Missing Google Sheets configuration: Neither GOOGLE_SHEETS_WEBHOOK_URL nor Google Service Account credentials are set.');
        throw new Error('Missing Google Sheets configuration');
    }

    console.log('Attempting to add row to Google Sheet via Service Account...');

    try {
        const serviceAccountAuth = new JWT({
            email: serviceAccountEmail,
            key: privateKey,
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        const doc = new GoogleSpreadsheet(sheetId, serviceAccountAuth);
        await doc.loadInfo();
        console.log('Loaded spreadsheet:', doc.title);

        const sheet = doc.sheetsByIndex[0];
        if (!sheet) {
            throw new Error('No sheet found in the document');
        }

        console.log('Found sheet:', sheet.title);
        await sheet.loadHeaderRow(2);
        const initialHeaders = sheet.headerValues || [];
        const normalizedInitial = initialHeaders.map((header) => header.toLowerCase().replace(/[^a-z0-9]/g, ''));
        const nextHeaders = [...initialHeaders];
        if (!normalizedInitial.includes('leadid')) nextHeaders.push('Lead ID');
        if (!normalizedInitial.includes('sourcepage')) nextHeaders.push('Source Page');
        if (!normalizedInitial.includes('utm') && !normalizedInitial.includes('attribution')) nextHeaders.push('UTM');
        if (nextHeaders.length !== initialHeaders.length) {
            if (nextHeaders.length > sheet.columnCount) {
                await sheet.resize({ rowCount: sheet.rowCount, columnCount: nextHeaders.length });
            }
            await sheet.setHeaderRow(nextHeaders, 2);
            await sheet.loadHeaderRow(2);
        }
        const headers = sheet.headerValues || [];
        console.log('Headers:', headers);

        const rowData: Record<string, string | number | boolean> = {};

        if (headers.includes('Lead Type')) rowData['Lead Type'] = data.leadType || 'Contact Us';
        if (headers.includes('First Name')) rowData['First Name'] = data.firstName;
        if (headers.includes('Last Name')) rowData['Last Name'] = data.lastName || '';
        if (headers.includes('Phone')) rowData['Phone'] = data.phone; // RAW mode keeps it as text
        if (headers.includes('Email')) rowData['Email'] = data.email || '';
        if (headers.includes('Message')) rowData['Message'] = data.message || '';
        const normalizedHeaders = headers.map((header) => header.toLowerCase().replace(/[^a-z0-9]/g, ''));
        const leadIdHeader = headers[normalizedHeaders.indexOf('leadid')];
        if (leadIdHeader) rowData[leadIdHeader] = data.leadId || '';
        const sourcePageHeader = headers[normalizedHeaders.indexOf('sourcepage')];
        const utmHeader = headers[normalizedHeaders.indexOf('utm')] || headers[normalizedHeaders.indexOf('attribution')];
        if (sourcePageHeader) rowData[sourcePageHeader] = data.sourcePage || '';
        if (utmHeader) rowData[utmHeader] = JSON.stringify(data.utm || {});

        if (headers.includes('Interested College')) {
            rowData['Interested College'] = data.interestedCollege || '';
        } else if (headers.includes('Intrested College')) {
            rowData['Intrested College'] = data.interestedCollege || '';
        } else if (headers.includes('College')) {
            rowData['College'] = data.interestedCollege || '';
        }

        if (headers.includes('Submitted At')) rowData['Submitted At'] = data.submittedAt;
        if (headers.includes('Date')) rowData['Date'] = data.submittedAt;

        // RAW: values are stored as typed, never evaluated as formulas.
        const newRow = await sheet.addRow(rowData, { raw: true });
        console.log('Successfully added row to Google Sheet, row:', newRow?.rowNumber);
    } catch (error) {
        console.error('Google Sheets Service Account error:', error);
        throw error;
    }
}
