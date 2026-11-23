/**
 * UTM and Google Ads click-ID capture.
 *
 * On the first page view of a session, reads `gclid`, `utm_source`,
 * `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term` from
 * the URL search parameters and persists them in sessionStorage.
 *
 * Subsequent calls return the stored values so that conversion events
 * and lead-form submissions carry the original acquisition context
 * even after internal navigation.
 */

const STORAGE_KEY = "akashtalks_utm";

export type UtmParams = {
    gclid?: string;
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
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
];

/** Capture UTM parameters from the current URL. Call once per page load. */
export function captureUtm(): UtmParams {
    if (typeof window === "undefined") return {};

    // Return stored values if already captured this session
    try {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (stored) return JSON.parse(stored) as UtmParams;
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
        const referrer = new URL(document.referrer);
        if (referrer.hostname !== url.hostname) params.referrer_host = referrer.hostname;
    }
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(params));
    } catch {
        // Storage full or blocked — values still available in-memory
    }

    return params;
}

/** Retrieve any stored UTM parameters from this session. */
export function getStoredUtm(): UtmParams {
    if (typeof window === "undefined") return {};
    try {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        return stored ? (JSON.parse(stored) as UtmParams) : {};
    } catch {
        return {};
    }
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
