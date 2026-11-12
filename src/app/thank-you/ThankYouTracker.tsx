"use client";

import { useEffect } from "react";
import { pushToDataLayer } from "@/lib/gtag";

export function ThankYouTracker() {
    useEffect(() => {
        // Fire dataLayer event on thank you page load for GTM and Google Ads conversion triggers
        pushToDataLayer({
            event: "pageview_thank_you",
            page_title: "Thank You | Akash Talks",
            page_path: "/thank-you",
            page_location: typeof window !== "undefined" ? window.location.href : "https://www.akashtalks.in/thank-you",
        });

        // Also fire gtag event if available
        if (typeof window !== "undefined" && typeof window.gtag === "function") {
            window.gtag("event", "thank_you_view", {
                page_path: "/thank-you",
            });
        }
    }, []);

    return null;
}

