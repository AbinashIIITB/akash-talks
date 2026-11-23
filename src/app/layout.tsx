import type { Metadata } from "next";
import { jsonLdText } from "@/lib/content";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { GoogleTagManager } from "@next/third-parties/google";
import { getContents } from "@/lib/cms/content";
import { getListingColleges, getListingMedicalColleges } from "@/lib/cms/listing-data";
import { JsonLd } from "@/lib/cms/seo";
import { getSiteContent, buildRootMetadata, buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/cms/site-server";
import { SiteContentProvider } from "@/components/cms/SiteContentProvider";
import type { SiteContent } from "@/content/cms/site.defaults";
import { GA4_ID as DEFAULT_GA4_ID, GOOGLE_ADS_ID as DEFAULT_ADS_ID, GOOGLE_ADS_LEAD_LABEL as DEFAULT_LEAD_LABEL } from "@/lib/gtag";

const inter = localFont({ src: "../fonts/inter-latin.woff2", display: "swap", weight: "100 900" });

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildRootMetadata(await getSiteContent());
}

import { SiteShell } from "@/components/layout/SiteShell";
import { ThemeTransitionProvider } from "@/components/providers/theme-transition-provider";
import { CounsellingDialogProvider } from "@/components/providers/CounsellingDialogProvider";
import Script from "next/script";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [c, enquiryColleges, enquiryMedical] = await Promise.all([
    getContents(["site", "navbar", "footer", "floating", "forms"]),
    getListingColleges(),
    getListingMedicalColleges(),
  ]);
  const site = c.site as SiteContent;
  const { ga4Id, gtmId: GTM_ID, googleAdsId: GOOGLE_ADS_ID, googleAdsLeadLabel: LEAD_LABEL } = site.analytics;
  // CMS placeholders such as "[SENSITIVE]" have appeared in the public HTML.
  // Never configure gtag with an invalid measurement ID.
  const GA4_ID = /^G-[A-Z0-9]{8,}$/.test(ga4Id?.trim() || "") ? ga4Id.trim() : DEFAULT_GA4_ID;
  // Browser conversion events read these only when the admin changed them (otherwise the script is unchanged).
  const gtagIdOverrides: Record<string, string> = {};
  if (GOOGLE_ADS_ID && GOOGLE_ADS_ID !== DEFAULT_ADS_ID) gtagIdOverrides.adsId = GOOGLE_ADS_ID;
  if (LEAD_LABEL && LEAD_LABEL !== DEFAULT_LEAD_LABEL) gtagIdOverrides.leadLabel = LEAD_LABEL;
  const gtagOverrideScript = Object.keys(gtagIdOverrides).length ? `window.__gtagIds = ${JSON.stringify(gtagIdOverrides).replace(/</g, "\\u003c")};\n            ` : "";
  // JSON-LD Structured Data for Organization and WebSite
  const organizationSchema = buildOrganizationJsonLd(site);
  const websiteSchema = buildWebsiteJsonLd(site);

  return (
    <html lang={site.htmlLang} suppressHydrationWarning>
      {GTM_ID ? <GoogleTagManager gtmId={GTM_ID} /> : null}
      <head>
        <link rel="alternate" type="application/rss+xml" title={site.meta.rssTitle} href={`${site.url}/feed.xml`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdText(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdText(websiteSchema) }}
        />
        <JsonLd seo={site.seo} />
      </head>
      <body className={inter.className}>
        {/* Google Tag Manager (noscript) */}
        {GTM_ID ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ) : null}
        {/* End Google Tag Manager (noscript) */}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
        <Script id="google-tag" strategy="afterInteractive">
          {`
            ${gtagOverrideScript}window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GOOGLE_ADS_ID}');
            gtag('config', '${GA4_ID}');
          `}
        </Script>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeTransitionProvider>
            <SiteContentProvider
              value={{
                site: { name: site.name, company: site.company, youtube: site.youtube },
                navbar: c.navbar,
                footer: c.footer,
                floating: c.floating,
                forms: c.forms,
              }}
            >
            <CounsellingDialogProvider>
              <SiteShell
                enquiryColleges={enquiryColleges.map(({ name, reviews }) => ({ name, reviews }))}
                enquiryMedical={enquiryMedical.map(({ name, reviews }) => ({ name, reviews }))}
              >
                {children}
              </SiteShell>
            </CounsellingDialogProvider>
            </SiteContentProvider>
          </ThemeTransitionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
