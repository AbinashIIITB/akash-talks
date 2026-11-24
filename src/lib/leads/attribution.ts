/** First-touch acquisition data and the page where a lead actually submitted. */
const ACQUISITION_KEYS = [
  'gclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'fbclid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'landing_page',
  'referrer_host',
] as const;

export type LeadAttribution = Partial<Record<(typeof ACQUISITION_KEYS)[number] | 'guide_path', string>>;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function cleanValue(value: unknown): string {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 200)
    : '';
}

function cleanPath(value: unknown): string {
  const raw = cleanValue(value);
  if (!raw) return '';
  try {
    return new URL(raw, 'https://akashtalks.invalid').pathname.slice(0, 300);
  } catch {
    return '';
  }
}

function cleanGuidePath(value: unknown): string {
  const raw = cleanValue(value);
  if (!/^\/(?:iem|uem|guides|blog)(?:\/[a-z0-9-]+)*$/.test(raw)) return '';
  return raw;
}

/** Page where the person submitted; intentionally separate from first-touch landing_page. */
export function extractLeadSourcePage(request?: Request, body?: unknown): string {
  const explicit = cleanPath(record(body).sourcePage);
  if (explicit) return explicit;
  try {
    const referer = request?.headers.get('referer');
    return referer ? cleanPath(new URL(referer).pathname) : '';
  } catch {
    return '';
  }
}

/** Keep a captured first touch intact; fall back for clients without a landing page. */
export function extractLeadAttribution(request?: Request, body?: unknown): LeadAttribution {
  const payload = record(body);
  const nested = record(payload.utm);
  const output: LeadAttribution = {};

  for (const key of ACQUISITION_KEYS) {
    const value = key === 'landing_page' ? cleanPath(nested[key]) : cleanValue(nested[key]);
    if (value) output[key] = value;
  }

  const guidePath = cleanGuidePath(payload.guidePath);
  if (guidePath) output.guide_path = guidePath;
  // Missing tags on a captured landing are meaningful. Later pages can carry
  // different tracking tags, which would turn an untagged visit into a paid or referral lead.
  if (output.landing_page) return output;

  let referrer: URL | null = null;
  try {
    const value = request?.headers.get('referer');
    if (value) referrer = new URL(value);
  } catch {
    referrer = null;
  }

  if (referrer) {
    for (const key of ACQUISITION_KEYS) {
      if (key === 'landing_page' || key === 'referrer_host' || output[key]) continue;
      const value = cleanValue(referrer.searchParams.get(key));
      if (value) output[key] = value;
    }
  }

  const legacy: Record<(typeof ACQUISITION_KEYS)[number], unknown> = {
    gclid: payload.gclid,
    gbraid: payload.gbraid,
    wbraid: payload.wbraid,
    msclkid: payload.msclkid,
    fbclid: payload.fbclid,
    utm_source: payload.source,
    utm_medium: payload.medium,
    utm_campaign: payload.campaign,
    utm_content: payload.content,
    utm_term: payload.term,
    landing_page: payload.landingPage,
    referrer_host: payload.referrerHost,
  };
  for (const key of ACQUISITION_KEYS) {
    if (output[key]) continue;
    const value = key === 'landing_page' ? cleanPath(legacy[key]) : cleanValue(legacy[key]);
    if (value) output[key] = value;
  }

  if (!output.referrer_host && referrer) {
    try {
      const requestUrl = request?.url ? new URL(request.url) : null;
      if (requestUrl && requestUrl.hostname !== referrer.hostname) {
        output.referrer_host = cleanValue(referrer.hostname);
      }
    } catch {
      // Do not infer an external referrer when the request origin is unavailable.
    }
  }
  return output;
}

/** Keep submission-page and first-touch fields distinct in CRMs without custom schemas. */
export function formatLeadAttribution(utm?: LeadAttribution, sourcePage?: string): string[] {
  const lines: string[] = [];
  if (sourcePage) lines.push(`Submission page: ${sourcePage.slice(0, 300)}`);
  const firstTouch = cleanPath(utm?.landing_page);
  if (firstTouch) lines.push(`First-touch landing page: ${firstTouch}`);
  const guide = cleanGuidePath(utm?.guide_path);
  if (guide) lines.push(`Counselling guide: ${guide}`);
  const campaignFields = ACQUISITION_KEYS
    .filter((key) => key !== 'landing_page' && key !== 'referrer_host' && utm?.[key])
    .map((key) => `${key}=${utm?.[key]}`);
  if (utm?.referrer_host) campaignFields.push(`referrer_host=${utm.referrer_host}`);
  if (campaignFields.length) lines.push(`Acquisition: ${campaignFields.join('; ')}`);
  return lines;
}
