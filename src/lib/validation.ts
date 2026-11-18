/**
 * Strict Indian mobile number validation utility.
 * Enforces TRAI specifications and filters out dummy/fake numbers.
 */

export interface PhoneValidationResult {
    isValid: boolean;
    error?: string;
    cleanPhone?: string;
}

/** Default error texts (editable in the admin under Forms > Phone number errors). */
export const PHONE_ERROR_DEFAULTS = {
    required: 'Mobile number is required',
    length: 'Please enter a valid 10-digit Indian mobile number',
    prefix: 'Indian mobile numbers must start with 6, 7, 8, or 9',
    identical: 'Please enter a genuine mobile number (cannot be all identical digits)',
    fewUnique: 'Please enter a genuine mobile number (insufficient unique digits)',
    repeating: 'Please enter a genuine mobile number (too many repeating digits)',
    pattern: 'Please enter a valid personal mobile number (repeating pattern detected)',
    personal: 'Please enter a valid personal mobile number',
    sequential: 'Please enter a valid active mobile number (sequential digits detected)',
    dummy: 'Please enter a valid active mobile number',
};

export type PhoneErrorMessages = typeof PHONE_ERROR_DEFAULTS;

export function validateIndianMobile(phone: string | undefined | null, messages?: Partial<PhoneErrorMessages>): PhoneValidationResult {
    const m = { ...PHONE_ERROR_DEFAULTS, ...messages };
    if (!phone || typeof phone !== 'string' || !phone.trim()) {
        return { isValid: false, error: m.required };
    }

    // Strip all non-digit characters (spaces, dashes, parens, plus)
    const rawDigits = phone.replace(/\D/g, '');

    // Normalize common Indian country code prefixes
    let digits = rawDigits;
    if (digits.length === 12 && digits.startsWith('91')) {
        digits = digits.slice(2);
    } else if (digits.length === 11 && digits.startsWith('0')) {
        digits = digits.slice(1);
    }

    // Rule 1: Must be exactly 10 digits
    if (digits.length !== 10) {
        return { isValid: false, error: m.length };
    }

    // Rule 2: Must start with 6, 7, 8, or 9 (TRAI valid mobile allocation)
    if (!/^[6-9]/.test(digits)) {
        return { isValid: false, error: m.prefix };
    }

    // Rule 3: Rejects all-identical numbers (e.g., 9999999999, 8888888888, 7777777777)
    if (/^(\d)\1{9}$/.test(digits)) {
        return { isValid: false, error: m.identical };
    }

    // Rule 4: Rejects numbers with very low digit diversity (fewer than 4 unique digits, e.g. 9888888888, 9898898988, 9811111111)
    const uniqueDigits = new Set(digits.split(''));
    if (uniqueDigits.size < 4) {
        return { isValid: false, error: m.fewUnique };
    }

    // Rule 5: Rejects 5 or more consecutive identical digits (e.g., 9811111222, 9999912345)
    if (/(\d)\1{4,}/.test(digits)) {
        return { isValid: false, error: m.repeating };
    }

    // Rule 6: Rejects multi-block repeating patterns (e.g., 1111222 patterns: two separate runs of 3+ identical digits like 999888xxxx or 9811112222)
    if (/(.)\1{2,}.*(.)\2{2,}/.test(digits)) {
        return { isValid: false, error: m.pattern };
    }

    // Rule 7: Rejects 2-digit repeating patterns (e.g., 9898989898, 9191919191, 7878787878)
    if (/^(\d{2})\1{4}$/.test(digits)) {
        return { isValid: false, error: m.personal };
    }

    // Rule 8: Rejects 3-digit repeating patterns (e.g., 9879879879)
    if (/^(\d{3})\1{2}\d?$/.test(digits)) {
        return { isValid: false, error: m.personal };
    }

    // Rule 9: Rejects 6+ consecutive sequential ascending or descending digits (e.g., 987654xxxx, 678901xxxx)
    const ascending = '0123456789012345';
    const descending = '9876543210987654';
    for (let i = 0; i <= digits.length - 6; i++) {
        const slice = digits.slice(i, i + 6);
        if (ascending.includes(slice) || descending.includes(slice)) {
            return { isValid: false, error: m.sequential };
        }
    }

    // Rule 10: Rejects common test and dummy sequences
    const dummySequences = new Set([
        '1234567890',
        '0123456789',
        '9876543210',
        '0987654321',
        '2345678901',
        '1234512345',
        '9876598765',
        '9988776655',
        '9123456789',
        '9012345678',
        '9876501234',
        '9000000000',
        '8000000000',
        '7000000000',
        '6000000000',
        '9876512345',
        '9123491234',
        '9876543211',
        '9876543212',
    ]);

    if (dummySequences.has(digits)) {
        return { isValid: false, error: m.dummy };
    }

    return { isValid: true, cleanPhone: digits };
}
