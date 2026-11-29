"use client";

import { GoogleTagManager } from "@next/third-parties/google";
import { usePathname } from "next/navigation";
import Script from "next/script";

type Props = {
  tagManagerId: string;
  adsId: string;
  analyticsId: string;
  overrideScript: string;
};

export function PublicGoogleTags({ tagManagerId, adsId, analyticsId, overrideScript }: Props) {
  const pathname = usePathname();
  if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  return (
    <>
      {tagManagerId && <GoogleTagManager gtmId={tagManagerId} />}
      {tagManagerId && (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${tagManagerId}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
      )}
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${adsId}`} strategy="afterInteractive" />
      <Script id="google-tag" strategy="afterInteractive">
        {`
          ${overrideScript}window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${adsId}');
          gtag('config', '${analyticsId}');
        `}
      </Script>
    </>
  );
}
