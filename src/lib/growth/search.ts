import { createSign } from 'node:crypto';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SEARCH_ANALYTICS_URL = 'https://searchconsole.googleapis.com/webmasters/v3/sites';
const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 28;
const LAG_DAYS = 3;
const PAGE_SIZE = 25_000;
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

type SearchRow = {
  query: string;
  path: string;
  clicks: number;
  impressions: number;
  position: number;
  previousClicks: number | null;
  previousPosition: number | null;
  priority: number;
};

type GscRow = { keys?: string[]; clicks?: number; impressions?: number; position?: number };
type ServiceAccount = { client_email?: string; private_key?: string; token_uri?: string };

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function b64url(value: string | Buffer): string {
  return Buffer.from(value).toString('base64url');
}

function isRelevantQuery(query: string): boolean {
  return /\biem\b|institute of engineering (and|&) management|\biemjee\b|আইইএম/i.test(query) && !/public school|earphone/i.test(query);
}

function opportunityScore(impressions: number, position: number, clicks: number): number {
  if (impressions <= 0) return 0;
  // Favor meaningful demand near the first page, where a content improvement can win clicks.
  const rankFactor = position >= 3 && position <= 20 ? 1 : position < 3 ? 0.35 : 0.15;
  const demandFactor = Math.log2(impressions + 1);
  const clickGap = Math.max(0.2, 1 - clicks / impressions);
  return Math.round(Math.min(100, demandFactor * rankFactor * clickGap * 12));
}

async function refreshReadOnly(raw: string): Promise<string> {
  const {client_id, client_secret, refresh_token} = JSON.parse(raw);
  if (![client_id, client_secret, refresh_token].every(v => typeof v === 'string' && v.trim())) {
    throw new Error('Incomplete GSC OAuth configuration');
  }
  const response = await fetch(TOKEN_URL, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000),
    body: new URLSearchParams({grant_type:'refresh_token', client_id, client_secret, refresh_token}),
  });
  if (!response.ok) throw new Error(`GSC OAuth refresh failed (${response.status})`);
  const result = await response.json();
  if (!result.access_token || result.scope !== SCOPE) throw new Error('Expected read-only Search Console access');
  return result.access_token;
}

async function accessToken(account: ServiceAccount): Promise<string> {
  if (!account.client_email || !account.private_key) throw new Error('GSC service account JSON is missing client_email or private_key');
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(JSON.stringify({
    iss: account.client_email,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  }))}`;
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const assertion = `${unsigned}.${signer.sign(account.private_key).toString('base64url')}`;
  const response = await fetch(TOKEN_URL, {
    method: 'POST', redirect:'error', signal:AbortSignal.timeout(12000),
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  if (!response.ok) throw new Error(`GSC token request failed (${response.status})`);
  const payload = await response.json() as { access_token?: string };
  if (!payload.access_token) throw new Error('GSC token response did not include an access token');
  return payload.access_token;
}

async function fetchWindow(siteUrl: string, token: string, startDate: string, endDate: string): Promise<GscRow[]> {
  const endpoint = `${SEARCH_ANALYTICS_URL}/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
  const allRows: GscRow[] = [];
  let startRow = 0;
  while (true) {
    const response = await fetch(endpoint, {
      method: 'POST', redirect:'error', signal:AbortSignal.timeout(12000),
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        startDate, endDate, type: 'web', dimensions: ['query', 'page'],
        dimensionFilterGroups: [{ filters: [{ dimension: 'country', operator: 'equals', expression: 'ind' }] }],
        rowLimit: PAGE_SIZE, startRow,
      }),
    });
    if (!response.ok) throw new Error(`GSC search analytics request failed (${response.status})`);
    const payload = await response.json() as { rows?: GscRow[] };
    const rows = payload.rows || [];
    allRows.push(...rows);
    if (rows.length < PAGE_SIZE) break;
    startRow += rows.length;
  }
  return allRows;
}

function aggregate(rows: GscRow[]): Map<string, { query: string; path: string; clicks: number; impressions: number; position: number }> {
  const map = new Map<string, { query: string; path: string; clicks: number; impressions: number; weightedPosition: number }>();
  for (const row of rows) {
    const query = row.keys?.[0]?.trim();
    const page = row.keys?.[1];
    if (!query || !page || !isRelevantQuery(query)) continue;
    let path: string;
    try { path = new URL(page).pathname; } catch { continue; }
    const key = `${query.toLocaleLowerCase()}\u0000${path}`;
    const clicks = Number(row.clicks) || 0;
    const impressions = Number(row.impressions) || 0;
    const position = Number(row.position) || 0;
    const current = map.get(key) || { query, path, clicks: 0, impressions: 0, weightedPosition: 0 };
    current.clicks += clicks;
    current.impressions += impressions;
    current.weightedPosition += position * impressions;
    map.set(key, current);
  }
  return new Map([...map].map(([key, row]) => [key, {
    query: row.query, path: row.path, clicks: row.clicks, impressions: row.impressions,
    position: row.impressions ? row.weightedPosition / row.impressions : 0,
  }]));
}

/** Collect India-only Search Console data for two complete, adjacent 28-day windows. */
export async function collectSearch(now = new Date()): Promise<{ start: string; end: string; previousStart: string; previousEnd: string; rows: SearchRow[] }> {
  const rawAccount = process.env.GSC_SERVICE_ACCOUNT_JSON;
  const siteUrl = process.env.GSC_SITE_URL;
  const oauth = process.env.GSC_READONLY_OAUTH_JSON;
  if ((!rawAccount && !oauth) || !siteUrl) throw new Error('GSC_SERVICE_ACCOUNT_JSON and GSC_SITE_URL are required');
  let account: ServiceAccount;
  try { account = JSON.parse(rawAccount || "{}") as ServiceAccount; } catch { throw new Error('GSC_SERVICE_ACCOUNT_JSON must contain valid JSON'); }

  const endDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - LAG_DAYS));
  const startDate = new Date(endDate.getTime() - (WINDOW_DAYS - 1) * DAY_MS);
  const previousEndDate = new Date(startDate.getTime() - DAY_MS);
  const previousStartDate = new Date(previousEndDate.getTime() - (WINDOW_DAYS - 1) * DAY_MS);
  const [start, end, previousStart, previousEnd] = [startDate, endDate, previousStartDate, previousEndDate].map(formatDate);
  const token = rawAccount ? await accessToken(account) : await refreshReadOnly(oauth!);
  const [currentRaw, previousRaw] = await Promise.all([
    fetchWindow(siteUrl, token, start, end),
    fetchWindow(siteUrl, token, previousStart, previousEnd),
  ]);
  const current = aggregate(currentRaw);
  const previous = aggregate(previousRaw);
  const result: SearchRow[] = [];
  for (const [key, row] of current) {
    const before = previous.get(key);
    result.push({
      query: row.query, path: row.path, clicks: row.clicks, impressions: row.impressions, position: row.position,
      previousClicks: before ? before.clicks : null,
      previousPosition: before ? before.position : null,
      priority: opportunityScore(row.impressions, row.position, row.clicks),
    });
  }
  return { start, end, previousStart, previousEnd, rows: result.sort((a, b) => b.priority - a.priority || b.impressions - a.impressions) };
}
