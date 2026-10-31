import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { rootOrganizationJsonLd, rootWebsiteJsonLd, SITE_NAME, SITE_URL } from "@/lib/seo";
import { GoogleTagManager } from "@next/third-parties/google";
import { GA4_ID, GOOGLE_ADS_ID, GTM_ID } from "@/lib/gtag";

const inter = localFont({ src: "../fonts/inter-latin.woff2", display: "swap", weight: "100 900" });

const siteConfig = {
  name: SITE_NAME,
  url: SITE_URL,
  description: "Direct B.Tech and MBBS admission counseling for West Bengal, Karnataka, Maharashtra, Tamil Nadu, Uttarakhand, Odisha, and Uttar Pradesh. Fees, cutoffs, and a free counselor callback.",
  keywords: [
    // High-intent commercial keywords
    "direct admission in engineering colleges",
    "management quota admission 2027",
    "B.Tech admission consultant Kolkata",
    "MBBS admission guidance",
    "college admission consultant India",
    // Location + Course intent
    "direct B.Tech admission West Bengal",
    "engineering colleges in Kolkata",
    "private engineering colleges Karnataka",
    "management quota fees Maharashtra",
    // Exam-specific
    "WBJEE counseling 2027",
    "COMEDK admission guidance",
    "MHT-CET college admission",
    "NEET counseling West Bengal",
    // IEMJEE + IEM specific
    "IEMJEE 2027",
    "IEMJEE application",
    "IEMJEE syllabus",
    "IEMJEE eligibility",
    "IEM Kolkata admission",
    "IEM Salt Lake fees",
    "IEM B.Tech CSE admission",
    "IEMCET 2027",
    // MBA specific
    "IEM MBA admission",
    "MBA colleges Kolkata",
    "IEM MBA fees",
    "MBA admission Kolkata 2027",
    // College-specific (money keywords)
    "Heritage Institute of Technology fees",
    "Techno India Salt Lake admission",
    "Haldia Institute of Technology placement",
    "VIT Vellore management quota",
    "RV College Bangalore admission",
    "MIT Pune fees structure",
    // Generic support
    "career counseling India",
    "education consultant Kolkata",
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Direct B.Tech & MBBS Admission 2027 | Akash Talks",
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: "Akash Talks" }],
  creator: "Akash Talks",
  publisher: "Akash Talks",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: "Direct B.Tech & MBBS Admission 2027 | Akash Talks",
    description: siteConfig.description,
    images: [
      {
        url: "/college.webp",
        width: 1200,
        height: 630,
        alt: "Akash Talks - College Admission Guidance",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Direct B.Tech & MBBS Admission 2027 | Akash Talks",
    description: siteConfig.description,
    images: ["/college.webp"],
  },
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } }
      : {}),
  },
  alternates: {
    canonical: siteConfig.url,
  },
  category: "Education",
  other: { "application-name": "Akash Talks" },
};

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/ui/floating-contact";
import { ThemeTransitionProvider } from "@/components/providers/theme-transition-provider";
import { CounsellingDialogProvider } from "@/components/providers/CounsellingDialogProvider";
import { CounsellingDialog } from "@/components/ui/CounsellingDialog";
import { OpeningFormDialog } from "@/components/ui/OpeningFormDialog";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import { LeadAnalytics } from "@/components/analytics/LeadAnalytics";

// ... existing imports

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // JSON-LD Structured Data for Organization and WebSite
  const organizationSchema = rootOrganizationJsonLd();
  const websiteSchema = rootWebsiteJsonLd();

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <GoogleTagManager gtmId={GTM_ID} />
      <head>
        <link rel="alternate" type="application/rss+xml" title="Akash Talks Blog" href={`${SITE_URL}/feed.xml`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className={inter.className}>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
        <Script id="google-tag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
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
            <CounsellingDialogProvider>
              <div className="relative flex min-h-screen flex-col">
                <Navbar />
                <a className="skip-content" href="#main-content">Skip to content</a>
                <main id="main-content" className="flex-1">{children}</main>
                <Footer />
                <FloatingContact />
                <CounsellingDialog />
                <OpeningFormDialog />
                <LeadAnalytics />
                <Analytics />
              </div>
            </CounsellingDialogProvider>
          </ThemeTransitionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
