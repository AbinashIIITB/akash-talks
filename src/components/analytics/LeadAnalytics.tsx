"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackContactClick, trackContentView, trackFormStart, trackCounsellingClick } from "@/lib/gtag";
import { captureUtm } from "@/lib/utm";

function channelFor(href: string): "phone" | "whatsapp" | "email" | null {
    if (href.startsWith("tel:")) return "phone";
    if (href.startsWith("mailto:")) return "email";
    if (href.includes("wa.me/") || href.includes("api.whatsapp.com")) return "whatsapp";
    return null;
}

export function LeadAnalytics() {
    const pathname = usePathname();

    useEffect(() => {
        captureUtm();
        trackContentView(pathname);
    }, [pathname]);

    useEffect(() => {
        const started = new WeakSet<HTMLFormElement>();

        const onClick = (event: MouseEvent) => {
            const anchor = (event.target as Element | null)?.closest?.("a");
            if (!anchor) return;
            const href = anchor.getAttribute("href") || "";
            const channel = channelFor(href);
            if (channel) trackContactClick(channel, href);
            const guide = anchor.getAttribute("data-counselling-context");
            if (guide) trackCounsellingClick(guide);
        };

        const onFocusIn = (event: FocusEvent) => {
            const field = event.target as Element | null;
            if (!field || typeof (field as HTMLElement).closest !== "function") return;
            const form = field.closest("form");
            if (!form || started.has(form)) return;
            started.add(form);
            const name = form.getAttribute("data-form") || form.getAttribute("name") || "lead_form";
            trackFormStart(name);
        };

        document.addEventListener("click", onClick);
        document.addEventListener("focusin", onFocusIn);
        return () => {
            document.removeEventListener("click", onClick);
            document.removeEventListener("focusin", onFocusIn);
        };
    }, []);

    return null;
}
