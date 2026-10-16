export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "G-FF19WBVKF0";
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-18090757488";
export const GOOGLE_ADS_LEAD_LABEL =
    process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || "NBb1CP7MopwcEPCarLJD";

export type LeadEvent = {
    leadType?: string;
    college?: string;
    exam?: string;
    email?: string;
    phone?: string;
    redirectUrl?: string;
};

declare global {
    interface Window {
        gtag: (...args: unknown[]) => void;
    }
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
export function trackConversion(context?: LeadEvent | string) {
    const event: LeadEvent = typeof context === "string" ? { redirectUrl: context } : context || {};
    setUserData(event);

    gtag("event", "conversion", {
        send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_LEAD_LABEL}`,
        value: 1.0,
        currency: "INR",
        event_callback: () => {
            if (event.redirectUrl) window.location.href = event.redirectUrl;
        },
    });

    gtag("event", "generate_lead", {
        currency: "INR",
        value: 1,
        lead_type: event.leadType || "form",
        college: event.college || undefined,
        exam: event.exam || undefined,
        intake_year: "2027",
    });
}

/** GA4 only. Phone and WhatsApp clicks are not Ads conversions. */
export function trackContactClick(channel: "phone" | "whatsapp" | "email", href: string) {
    gtag("event", "contact_click", {
        channel,
        link_url: href,
        page_path: window.location.pathname,
        intake_year: "2027",
    });
}

export function trackFormStart(formName: string) {
    gtag("event", "form_start", {
        form_name: formName,
        page_path: window.location.pathname,
    });
}

export function trackContentView(pathname: string) {
    const contentGroup = pathname.startsWith("/iem")
        ? "iem"
        : pathname.startsWith("/colleges")
          ? "engineering"
          : pathname.startsWith("/medical-colleges")
            ? "medical"
            : pathname.startsWith("/exams")
              ? "exam"
              : "site";

    gtag("event", "content_view", {
        content_group: contentGroup,
        page_path: pathname,
        intake_year: "2027",
    });
}
