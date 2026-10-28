# Zoho CRM Website Lead Integration Guide

This guide documents the complete setup used in **Akash Talks** so you can replicate it on any other website or Next.js project.

---

## Architecture Overview

```
User submits form on website
         │
         ▼
Next.js API Route (/api/contact or /api/counselling)
         │
         ├─► Primary Storage (e.g., Google Sheets / Database) [Must Succeed]
         │
         └─► Promise.allSettled()
                  │
                  ▼
         pushLeadToZoho(data) (Best-effort / Non-blocking)
                  │
                  ├─► Check Token Cache (Memory)
                  │       └─ Expired? ──► Refresh Token via Zoho OAuth
                  │
                  └─► POST /crm/v8/Leads (Zoho REST API)
                          ├─► Maps fields (Last_Name, Company, etc.)
                          ├─► Triggers Zoho CRM Workflows
                          └─► Auto-retries on 401 token invalidation
```

---

## Step 1: Zoho API Console Setup (Getting Credentials)

### 1.1 Open Zoho API Console
Choose the console URL matching your Zoho account's regional data center:
* **India (.in):** [https://api-console.zoho.in](https://api-console.zoho.in)
* **Global / US (.com):** [https://api-console.zoho.com](https://api-console.zoho.com)
* **Europe (.eu):** [https://api-console.zoho.eu](https://api-console.zoho.eu)
* **Australia (.com.au):** [https://api-console.zoho.com.au](https://api-console.zoho.com.au)

### 1.2 Create a Client
1. Click **Add Client**.
2. Select **Self Client** (recommended for server-to-server backend integrations where you generate a perpetual refresh token once).
3. Confirm to create.
4. Copy your **Client ID** and **Client Secret**.

### 1.3 Generate Authorization Code
1. Click the **Generate Code** tab inside your Self Client.
2. In the **Scope** input, paste:
   ```text
   ZohoCRM.modules.leads.CREATE,ZohoCRM.modules.leads.UPDATE,ZohoCRM.modules.leads.READ
   ```
3. Set **Time Duration** to `10 minutes`.
4. Enter any description (e.g., `Initial Setup`) and click **Create**.
5. Copy the generated code (e.g., `1000.xxxxxxxxxxxx`). *Note: This code expires in 10 minutes.*

### 1.4 Exchange Code for Refresh Token
Run this in PowerShell / Terminal or Postman (replace with your values and accounts domain):

```bash
curl -X POST https://accounts.zoho.in/oauth/v2/token \
  -d "grant_type=authorization_code" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "code=YOUR_GENERATED_CODE"
```

**Response:**
```json
{
  "access_token": "1000.xxxx...",
  "refresh_token": "1000.yyyy...",
  "api_domain": "https://www.zohoapis.in",
  "token_type": "Bearer",
  "expires_in": 3600
}
```
> [!IMPORTANT]
> Save the `refresh_token`. It does not expire unless explicitly revoked. This token allows your server to generate new access tokens forever without human interaction.

---

## Step 2: Environment Variables

Add these to your project's `.env.local` and your hosting provider (Vercel, AWS, Netlify):

```env
# Zoho CRM Required Credentials
ZOHO_CLIENT_ID=your_client_id
ZOHO_CLIENT_SECRET=your_client_secret
ZOHO_REFRESH_TOKEN=your_refresh_token

# Optional: Regional Domain overrides (defaults to .in)
# For US/Global:
# ZOHO_ACCOUNTS_URL=https://accounts.zoho.com
# ZOHO_API_DOMAIN=https://www.zohoapis.com
# For EU:
# ZOHO_ACCOUNTS_URL=https://accounts.zoho.eu
# ZOHO_API_DOMAIN=https://www.zohoapis.eu
```

---

## Step 3: TypeScript Integration Library

Create `src/lib/zoho-crm.ts`:

```typescript
export interface WebsiteLeadData {
    firstName: string;
    lastName?: string;
    phone: string;
    email?: string;
    message?: string;
    interestedCollege?: string; // or your custom category/product
    leadType?: string;
    submittedAt?: string;
}

const DEFAULT_ACCOUNTS_URL = 'https://accounts.zoho.in';
const DEFAULT_API_DOMAIN = 'https://www.zohoapis.in';
const TOKEN_SKEW_MS = 60_000; // Refresh 60s before actual expiry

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
 * Maps incoming form data onto standard Zoho Leads fields.
 * Note: Zoho CRM mandates "Last_Name" and "Company" by default.
 */
export function buildZohoLeadRecord(data: WebsiteLeadData): Record<string, string> {
    const first = (data.firstName || '').trim();
    const last = (data.lastName || '').trim();

    // In Zoho CRM, Last_Name is required. If only first name was provided, map it to Last_Name
    const record: Record<string, string> = {
        Last_Name: clip(last || first || 'Unknown', 80),
        Company: clip(data.interestedCollege || 'Website Lead', 200),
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

    // Build context notes into Description
    const lines = [`Lead type: ${(data.leadType || 'Contact Form').trim()}`];
    if (data.interestedCollege?.trim()) {
        lines.push(`Category/Interest: ${data.interestedCollege.trim()}`);
    }
    if (data.message?.trim()) {
        lines.push(`Message: ${data.message.trim()}`);
    }
    if (data.submittedAt?.trim()) {
        lines.push(`Submitted: ${data.submittedAt.trim()}`);
    }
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
            trigger: ['workflow'], // Triggers Zoho workflows/auto-responders
        }),
    });
}

/**
 * Pushes a single lead to Zoho CRM.
 * - Skips gracefully if credentials are not configured.
 * - Re-authenticates if cached token was invalidated.
 * - Throws if the API explicitly rejects the record.
 */
export async function pushLeadToZoho(data: WebsiteLeadData): Promise<void> {
    if (!zohoConfigured()) {
        console.warn('Zoho CRM skipped: missing ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, or ZOHO_REFRESH_TOKEN');
        return;
    }

    const record = buildZohoLeadRecord(data);
    let token = await getAccessToken();
    let response = await insertLead(token, record);
    let payload = (await response.json().catch(() => null)) as ZohoInsertResponse | null;

    // Retry once if token was rejected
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
```

---

## Step 4: Connecting to Next.js API Routes

In your form submission route (e.g. `src/app/api/contact/route.ts`):

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { pushLeadToZoho } from '@/lib/zoho-crm';
// import { appendToDatabase } from '@/lib/database';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { firstName, phone } = body;

        if (!firstName || !phone) {
            return NextResponse.json(
                { error: 'First name and phone number are required' },
                { status: 400 }
            );
        }

        const leadData = {
            firstName: body.firstName,
            lastName: body.lastName || '',
            phone: body.phone,
            email: body.email || '',
            message: body.message || '',
            interestedCollege: body.interestedCollege || '',
            leadType: body.leadType || 'Contact Form',
            submittedAt: new Date().toISOString(),
        };

        // Run primary storage and Zoho in parallel with Promise.allSettled
        const results = await Promise.allSettled([
            // appendToDatabase(leadData), // Primary storage
            pushLeadToZoho(leadData),      // Zoho CRM
        ]);

        // Log background failures without blocking user response
        results.forEach((result, idx) => {
            if (result.status === 'rejected') {
                console.error(`Operation ${idx} failed:`, result.reason);
            }
        });

        return NextResponse.json({ message: 'Lead submitted successfully!' }, { status: 200 });
    } catch (error) {
        console.error('Submission error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
```

---

## Critical Best Practices & Gotchas

| Feature | Why It Matters |
| :--- | :--- |
| **`Last_Name` Mandatory** | Standard Zoho CRM Leads module requires `Last_Name`. If your form has a single "Full Name" input, extract the first word as `First_Name` and the remainder as `Last_Name`, or fallback to `first` if only one word is provided. |
| **`Company` Mandatory** | Standard Zoho CRM requires `Company`. If the visitor doesn't supply a company name, supply a default like `'Website Lead'` or the name of your website. |
| **API Version** | Always use `/crm/v8/Leads` (the current REST API version). |
| **Workflow Triggers** | Passing `"trigger": ["workflow"]` in the POST payload ensures your CRM workflow rules, lead routing, and auto-responder emails run automatically upon lead creation. |
| **Data Center Matching** | If your Zoho account was created on `zoho.com` (US) instead of `zoho.in` (India), set `ZOHO_ACCOUNTS_URL=https://accounts.zoho.com` and `ZOHO_API_DOMAIN=https://www.zohoapis.com`. |
| **Non-blocking (allSettled)** | Never make your website form fail just because an external CRM had a temporary rate-limit or network hiccup. Use `Promise.allSettled()` and ensure primary storage is what determines the HTTP 200. |
