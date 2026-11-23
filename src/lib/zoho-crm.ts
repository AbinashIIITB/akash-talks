import type { ContactFormData } from '@/lib/google-sheets';
import { formatLeadAttribution } from '@/lib/leads/attribution';

const DEFAULT_ACCOUNTS_URL = 'https://accounts.zoho.in';
const DEFAULT_API_DOMAIN = 'https://www.zohoapis.in';
const TOKEN_SKEW_MS = 60_000;

type TokenCache = {
    accessToken: string;
    apiDomain: string;
    expiresAt: number;
};

type ZohoWriteResult = {
    code?: string;
    status?: string;
    message?: string;
    details?: { id?: string };
};

type ZohoInsertResponse = {
    data?: ZohoWriteResult[];
    code?: string;
    message?: string;
};

let tokenCache: TokenCache | null = null;
let tokenRefresh: Promise<TokenCache> | null = null;

function zohoConfigured(): boolean {
    return Boolean(
        process.env.ZOHO_CLIENT_ID &&
        process.env.ZOHO_CLIENT_SECRET &&
        process.env.ZOHO_REFRESH_TOKEN
    );
}

function clip(value: string, max: number): string {
    const trimmed = value.trim();
    return trimmed.length <= max ? trimmed : trimmed.slice(0, max);
}

function looksLikeEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Maps a website lead onto standard Zoho Leads fields.
 * New and Website are on the Leads layout. Other stages stay a counsellor action.
 */
export function buildZohoLeadRecord(data: ContactFormData): Record<string, string> {
    const first = (data.firstName || '').trim();
    const last = (data.lastName || '').trim();
    const record: Record<string, string> = {
        Last_Name: clip(last || first || 'Unknown', 80),
        Company: clip(data.interestedCollege || 'Akash Talks', 200),
        Lead_Status: 'New',
        Lead_Source: 'Website',
    };

    if (last && first) {
        record.First_Name = clip(first, 40);
    }

    const phone = (data.phone || '').trim();
    if (phone) {
        const safePhone = clip(phone, 30);
        record.Phone = safePhone;
        record.Mobile = safePhone;
    }

    const email = (data.email || '').trim();
    if (email && looksLikeEmail(email)) {
        record.Email = clip(email, 100);
    }

    const lines = [`Lead type: ${(data.leadType || 'Contact Us').trim() || 'Contact Us'}`];
    if (data.interestedCollege?.trim()) {
        lines.push(`College: ${data.interestedCollege.trim()}`);
    }
    if (data.message?.trim()) {
        lines.push(`Message: ${data.message.trim()}`);
    }
    if (data.submittedAt?.trim()) {
        lines.push(`Submitted: ${data.submittedAt.trim()}`);
    }
    lines.push(...formatLeadAttribution(data.utm, data.sourcePage));
    record.Description = clip(lines.join('\n'), 2000);

    return record;
}

async function refreshAccessToken(): Promise<TokenCache> {
    const clientId = process.env.ZOHO_CLIENT_ID;
    const clientSecret = process.env.ZOHO_CLIENT_SECRET;
    const refreshToken = process.env.ZOHO_REFRESH_TOKEN;
    if (!clientId || !clientSecret || !refreshToken) {
        throw new Error('Zoho CRM credentials are missing');
    }

    const accounts = (process.env.ZOHO_ACCOUNTS_URL || DEFAULT_ACCOUNTS_URL).replace(/\/$/, '');
    const body = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
    });

    const response = await fetch(`${accounts}/oauth/v2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
    });

    const payload = (await response.json().catch(() => null)) as {
        access_token?: string;
        expires_in?: number;
        api_domain?: string;
        error?: string;
    } | null;

    if (!payload?.access_token) {
        throw new Error(`Zoho token refresh failed: ${payload?.error || `HTTP ${response.status}`}`);
    }

    const expiresIn = Number(payload.expires_in) || 3600;
    const apiDomain = (
        payload.api_domain ||
        process.env.ZOHO_API_DOMAIN ||
        DEFAULT_API_DOMAIN
    ).replace(/\/$/, '');

    tokenCache = {
        accessToken: payload.access_token,
        apiDomain,
        expiresAt: Date.now() + expiresIn * 1000 - TOKEN_SKEW_MS,
    };
    return tokenCache;
}

async function getAccessToken(): Promise<TokenCache> {
    if (tokenCache && tokenCache.expiresAt > Date.now()) {
        return tokenCache;
    }
    if (!tokenRefresh) {
        tokenRefresh = refreshAccessToken().finally(() => {
            tokenRefresh = null;
        });
    }
    return tokenRefresh;
}

function isAuthFailure(status: number, payload: ZohoInsertResponse | null): boolean {
    if (status === 401) return true;
    const code = payload?.code || payload?.data?.[0]?.code;
    return code === 'INVALID_TOKEN' || code === 'AUTHENTICATION_FAILURE';
}

async function insertLead(token: TokenCache, record: Record<string, string>): Promise<Response> {
    return fetch(`${token.apiDomain}/crm/v8/Leads`, {
        method: 'POST',
        headers: {
            Authorization: `Zoho-oauthtoken ${token.accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            data: [record],
            trigger: ['workflow'],
        }),
    });
}

/**
 * Creates one Zoho lead. Skips when the three Zoho env vars are absent.
 * Throws on an API rejection. Callers must not treat that as a failed form.
 */
export async function pushLeadToZoho(data: ContactFormData): Promise<void> {
    if (!zohoConfigured()) {
        console.warn('Zoho CRM skipped: missing ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, or ZOHO_REFRESH_TOKEN');
        return;
    }

    const record = buildZohoLeadRecord(data);
    let token = await getAccessToken();
    let response = await insertLead(token, record);
    let payload = (await response.json().catch(() => null)) as ZohoInsertResponse | null;

    if (isAuthFailure(response.status, payload)) {
        tokenCache = null;
        token = await getAccessToken();
        response = await insertLead(token, record);
        payload = (await response.json().catch(() => null)) as ZohoInsertResponse | null;
    }

    const row = payload?.data?.[0];
    if (row?.status === 'success') {
        console.log('Zoho lead created:', row.details?.id || 'ok');
        return;
    }

    const code = row?.code || payload?.code || `HTTP ${response.status}`;
    const message = row?.message || payload?.message || 'Zoho lead insert failed';
    throw new Error(`Zoho lead rejected: ${code} ${message}`);
}
