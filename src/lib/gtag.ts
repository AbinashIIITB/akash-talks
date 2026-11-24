import { getStoredUtm } from "@/lib/utm";

// Match the AkashTalks web stream in GA4 property 559040388. A malformed build
// variable must not replace the live measurement ID.
export const GA4_ID = /^G-[A-Z0-9]{8,}$/.test(process.env.NEXT_PUBLIC_GA4_ID || "")
    ? process.env.NEXT_PUBLIC_GA4_ID!
    : "G-QJ1M0Z9R9W";
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-18090757488";
export const GOOGLE_ADS_LEAD_LABEL =
    process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || "mTBMCJ_RsbgdEPCarLJD";
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-TJJV3HQM";

export type LeadEvent = {
    leadId?: string;
    leadType?: string;
    college?: string;
    exam?: string;
    email?: string;
    phone?: string;
    redirectUrl?: string;
    campaign?: string;
    adGroup?: string;
    guidePath?: string;
};

declare global {
    interface Window {
        gtag: (...args: unknown[]) => void;
        /** Set by the root layout only when the admin changed the Ads id or lead label. */
        __gtagIds?: { adsId?: string; leadLabel?: string };
    }
}

export function pushToDataLayer(event: Record<string, unknown>) {
    if (typeof window === "undefined") return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(event);
}

function gtag(...args: unknown[]) {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    window.gtag(...args);
}

function toE164In(phone: string | undefined): string | undefined {
    if (!phone) return undefined;
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 10) return `+91${digits}`;
    if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
    if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
    return undefined;
}

function cleanEmail(email: string | undefined): string | undefined {
    if (!email) return undefined;
    const value = email.trim().toLowerCase();
    if (!value.includes("@") || value.length > 200) return undefined;
    return value;
}

function setUserData(event: LeadEvent) {
    const email = cleanEmail(event.email);
    const phone = toE164In(event.phone);
    if (!email && !phone) return;
    gtag("set", "user_data", {
        ...(email ? { email } : {}),
        ...(phone ? { phone_number: phone } : {}),
    });
}

/** Ads conversion plus GA4 generate_lead. Call only after a form is stored. */
export async function trackConversion(context?: LeadEvent | string) {
    const event: LeadEvent = typeof context === "string" ? { redirectUrl: context } : context || {};
    if (typeof window === "undefined") return;

    const utm = getStoredUtm();
    const leadPayload = {
        currency: "INR",
        value: 1,
        lead_type: event.leadType || "form",
        college: event.college || undefined,
        exam: event.exam || undefined,
        intake_year: "2027",
        campaign: event.campaign || utm.utm_campaign || undefined,
        ad_group: event.adGroup || utm.utm_content || undefined,
        traffic_source: utm.utm_source || undefined,
        traffic_medium: utm.utm_medium || undefined,
        landing_page: utm.landing_page || undefined,
        guide_path: event.guidePath || undefined,
    };

    let processed: Promise<void> | undefined;
    if (typeof window.gtag === "function") {
        const timeout = 1000;
        processed = new Promise<void>((resolve) => {
            const pending = new Set(["ads", "analytics"]);
            const timer = setTimeout(resolve, timeout);
            const complete = (destination: string) => {
                pending.delete(destination);
                if (pending.size === 0) {
                    clearTimeout(timer);
                    resolve();
                }
            };

            try {
                setUserData(event);
                gtag("event", "conversion", {
                    send_to: `${window.__gtagIds?.adsId || GOOGLE_ADS_ID}/${window.__gtagIds?.leadLabel || GOOGLE_ADS_LEAD_LABEL}`,
                    transaction_id: event.leadId,
                    value: 1.0,
                    currency: "INR",
                    event_callback: () => complete("ads"),
                    event_timeout: timeout,
                });
                gtag("event", "generate_lead", {
                    ...leadPayload,
                    event_callback: () => complete("analytics"),
                    event_timeout: timeout,
                });
            } catch {
                // A third-party tag error must not undo a successful submission.
                clearTimeout(timer);
                resolve();
            }
        });
    }
    pushToDataLayer({ event: "generate_lead", ...leadPayload });
    await processed;
    if (event.redirectUrl) window.location.href = event.redirectUrl;
}

/** GA4 only. Phone and WhatsApp clicks are not Ads conversions. */
export function trackContactClick(channel: "phone" | "whatsapp" | "email", href: string) {
    gtag("event", "contact_click", {
        channel,
        link_url: href,
        page_path: window.location.pathname,
        intake_year: "2027",
    });
    pushToDataLayer({
        event: "contact_click",
        channel,
        link_url: href,
        page_path: window.location.pathname,
    });
}

export function trackFormStart(formName: string) {
    gtag("event", "form_start", {
        form_name: formName,
        page_path: window.location.pathname,
    });
    pushToDataLayer({
        event: "form_start",
        form_name: formName,
        page_path: window.location.pathname,
    });
}

/** Classify a pathname into a content group for GA4 reporting. */
function contentGroupFor(pathname: string): string {
    if (pathname.startsWith("/iem/exams/iemjee")) return "iemjee";
    if (pathname.startsWith("/iem/exams/iemcet")) return "iemcet";
    if (pathname.startsWith("/iem")) return "iem";
    if (pathname.startsWith("/uem")) return "uem";
    if (pathname.startsWith("/guides/mba")) return "mba_guides";
    if (pathname.startsWith("/guides")) return "admission_guides";
    if (pathname.startsWith("/blog")) return "blog";
    if (pathname.startsWith("/tools")) return "planning_tools";
    if (pathname.startsWith("/colleges")) return "engineering";
    if (pathname.startsWith("/medical-colleges")) return "medical";
    if (pathname.startsWith("/exams")) return "exam";
    return "site";
}

export function trackContentView(pathname: string) {
    const contentGroup = contentGroupFor(pathname);
    const utm = getStoredUtm();

    gtag("event", "content_view", {
        content_group: contentGroup,
        page_path: pathname,
        intake_year: "2027",
        ...(utm.utm_campaign ? { campaign: utm.utm_campaign } : {}),
        ...(utm.utm_source ? { traffic_source: utm.utm_source } : {}),
    });
}

/** GA4 engagement only; a click is never a completed lead. */
export function trackCounsellingClick(guidePath: string) {
    gtag("event", "counselling_click", { guide_path: guidePath, page_path: window.location.pathname });
}
