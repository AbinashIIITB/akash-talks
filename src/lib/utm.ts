/**
 * UTM and Google Ads click-ID capture.
 *
 * On the first page view of a session, reads click IDs and UTM fields from
 * the URL search parameters and persists them in sessionStorage.
 *
 * Subsequent calls return the stored values so that conversion events
 * and lead-form submissions carry the original acquisition context
 * even after internal navigation.
 */

const STORAGE_KEY = "akashtalks_utm";
let sessionAttribution: UtmParams | undefined;

export type UtmParams = {
    gclid?: string;
    gbraid?: string;
    wbraid?: string;
    msclkid?: string;
    fbclid?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_content?: string;
    utm_term?: string;
    landing_page?: string;
    referrer_host?: string;
};

const UTM_KEYS: (keyof UtmParams)[] = [
    "gclid",
    "gbraid",
    "wbraid",
    "msclkid",
    "fbclid",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
];

/** Capture UTM parameters from the current URL. Call once per page load. */
export function captureUtm(): UtmParams {
    if (typeof window === "undefined") return {};
    if (sessionAttribution) return sessionAttribution;

    // Return stored values if already captured this session
    try {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (stored) {
            const parsed: unknown = JSON.parse(stored);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                const previous = parsed as Record<string, unknown>;
                const saved: UtmParams = {};
                for (const key of [...UTM_KEYS, "landing_page", "referrer_host"] as const) {
                    const value = previous[key];
                    if (typeof value === "string" && value.trim()) saved[key] = value;
                }
                if (Object.keys(saved).length > 0) {
                    // Legacy sessions may have campaign data without a landing path.
                    // Preserve the recorded tags without substituting a later page.
                    sessionAttribution = saved;
                    return sessionAttribution;
                }
            }
        }
    } catch {
        // sessionStorage blocked or corrupted — continue
    }

    const url = new URL(window.location.href);
    const params: UtmParams = {};

    for (const key of UTM_KEYS) {
        const value = url.searchParams.get(key);
        if (value) {
            params[key] = value;
        }
    }

    params.landing_page = url.pathname;
    if (document.referrer) {
        try {
            const referrer = new URL(document.referrer);
            if (referrer.hostname && referrer.hostname !== url.hostname) {
                params.referrer_host = referrer.hostname;
            }
        } catch {
            // A malformed referrer should not prevent saving the landing page.
        }
    }
    sessionAttribution = params;
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(params));
    } catch {
        // Storage full or blocked — values still available in-memory
    }

    return params;
}

/** Return first touch, capturing the current page if analytics has not run yet. */
export function getStoredUtm(): UtmParams {
    return captureUtm();
}

/** Check if the current session came from a Google Ads click. */
export function isAdsSession(): boolean {
    const utm = getStoredUtm();
    return Boolean(utm.gclid || utm.utm_source === "google");
}

/** Return campaign name if present (useful for lead-form hidden fields). */
export function campaignName(): string {
    return getStoredUtm().utm_campaign || "";
}
