import type { NextConfig } from "next";
import guideRedirects from "./src/content/guide-redirects.json";

const nextConfig: NextConfig = {
  // SEO: Consistent URL format (no trailing slashes)
  trailingSlash: false,
  // SEO: Redirect non-www to www for domain consolidation
  async redirects() {
    return [
      ...Object.entries(guideRedirects).map(([source, destination]) => ({ source, destination, permanent: true })),
      { source: '/iem/exams/iemjee/dates', destination: '/guides/iem-exam-dates', permanent: true },
      { source: '/iem/exams/iemjee-2027/dates', destination: '/guides/iem-exam-dates', permanent: true },
      { source: '/iem/exams/iemcet/dates', destination: '/guides/iem-exam-dates', permanent: true },
      { source: '/iem/exams/iemcet-2027/dates', destination: '/guides/iem-exam-dates', permanent: true },
      { source: '/iem/exams/iemjee/apply', destination: '/guides/iem-exam-apply', permanent: true },
      { source: '/iem/exams/iemjee-2027/apply', destination: '/guides/iem-exam-apply', permanent: true },
      { source: '/iem/exams/iemcet/apply', destination: '/guides/iem-exam-apply', permanent: true },
      { source: '/iem/exams/iemcet-2027/apply', destination: '/guides/iem-exam-apply', permanent: true },
      { source: '/iem/exams/iemjee/admit-card', destination: '/guides/iem-exam-admit-card', permanent: true },
      { source: '/iem/exams/iemjee-2027/admit-card', destination: '/guides/iem-exam-admit-card', permanent: true },
      { source: '/iem/exams/iemcet/admit-card', destination: '/guides/iem-exam-admit-card', permanent: true },
      { source: '/iem/exams/iemcet-2027/admit-card', destination: '/guides/iem-exam-admit-card', permanent: true },
      { source: '/iem/exams/iemjee/result', destination: '/guides/iem-exam-result', permanent: true },
      { source: '/iem/exams/iemjee-2027/result', destination: '/guides/iem-exam-result', permanent: true },
      { source: '/iem/exams/iemcet/result', destination: '/guides/iem-exam-result', permanent: true },
      { source: '/iem/exams/iemcet-2027/result', destination: '/guides/iem-exam-result', permanent: true },
      { source: '/iem/exams/iemjee/counselling', destination: '/guides/iem-exam-counselling', permanent: true },
      { source: '/iem/exams/iemjee-2027/counselling', destination: '/guides/iem-exam-counselling', permanent: true },
      { source: '/iem/exams/iemcet/counselling', destination: '/guides/iem-exam-counselling', permanent: true },
      { source: '/iem/exams/iemcet-2027/counselling', destination: '/guides/iem-exam-counselling', permanent: true },

      {
        source: '/:path*',
        has: [{ type: 'host', value: 'akashtalks.in' }],
        destination: 'https://www.akashtalks.in/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'iem.co.in' }],
        destination: 'https://www.akashtalks.in/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.iem.co.in' }],
        destination: 'https://www.akashtalks.in/:path*',
        permanent: true,
      },
      { source: '/iem-admission', destination: '/admissions', permanent: true },
      { source: '/iem/admissions', destination: '/iem', permanent: true },
      { source: '/guides/direct-admission', destination: '/iem/direct-admission', permanent: true },
      { source: '/iem/new-town', destination: '/uem/kolkata', permanent: true },
      { source: '/iem/jaipur', destination: '/uem/jaipur', permanent: true },
      { source: '/iem/new-town/fees', destination: '/uem/kolkata/fees', permanent: true },
      { source: '/iem/jaipur/fees', destination: '/uem/jaipur/fees', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/admission-2027', destination: '/guides/iem-2027', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/hostel', destination: '/guides/hostel-budget', permanent: true },
      { source: '/iem/new-town/placements', destination: '/guides/placement-statistics', permanent: true },
      { source: '/iem/jaipur/placements', destination: '/guides/placement-statistics', permanent: true },
      { source: '/iem/exams/iemjee-2027/centers', destination: '/iem/exams/iemjee/centres', permanent: true },
      { source: '/iem/exams/iemjee-2027/lateral', destination: '/iem/exams/iemjee/lateral-entry', permanent: true },
      // Exact matches first: the :path* rules add a trailing slash for the bare URL (two hops). Google Ads lands here.
      { source: '/iem/exams/iemjee-2027', destination: '/iem/exams/iemjee', permanent: true },
      { source: '/iem/exams/iemcet-2027', destination: '/iem/exams/iemcet', permanent: true },
      { source: '/iem/exams/iemjee-2027/:path*', destination: '/iem/exams/iemjee/:path*', permanent: true },
      { source: '/iem/exams/iemcet-2027/:path*', destination: '/iem/exams/iemcet/:path*', permanent: true },
      { source: '/iem/compare/iemjee-vs-wbjee', destination: '/guides/iem-wbjee-route', permanent: true },
      { source: '/iem/compare/salt-lake-vs-jaipur', destination: '/uem/compare/kolkata-vs-jaipur', permanent: true },
      { source: '/iem/compare/new-town-vs-jaipur', destination: '/uem/compare/kolkata-vs-jaipur', permanent: true },
      { source: '/iem/routes/wbjee', destination: '/guides/iem-wbjee-route', permanent: true },
      { source: '/iem/routes/jee-main', destination: '/guides/iem-cutoff', permanent: true },
      { source: '/iem/routes/reap', destination: '/uem/jaipur', permanent: true },
      { source: '/iem/routes/direct-counselling', destination: '/iem/direct-admission', permanent: true },
      { source: '/iem/routes/lateral-entry', destination: '/iem/exams/iemjee/lateral-entry', permanent: true },
      { source: '/iem/centers/:city', destination: '/iem/exams/iemjee/centres', permanent: true },
      { source: '/exams/iemjee', destination: '/iem/exams/iemjee', permanent: true },
      { source: '/exams/iemcet-entrance-exam', destination: '/iem/exams/iemcet', permanent: true },
      { source: '/colleges/iem-salt-lake', destination: '/colleges/institute-of-engineering-management-kolkata', permanent: true },
      { source: '/colleges/iem', destination: '/colleges/institute-of-engineering-management-kolkata', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/cse', destination: '/guides/cse-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/cse-aiml', destination: '/guides/cse-aiml-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/cse-ai', destination: '/guides/artificial-intelligence-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/cse-data-science', destination: '/guides/data-science-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/cse-ai-ds', destination: '/guides/ai-data-science-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/cse-iot', destination: '/guides/internet-of-things-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/cse-iot-cyber-blockchain', destination: '/guides/iot-cyber-blockchain-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/cse-cyber-security', destination: '/guides/cyber-security-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/it', destination: '/guides/information-technology-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/ece', destination: '/guides/ece-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/ee', destination: '/guides/electrical-engineering-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/mechanical', destination: '/guides/mechanical-engineering-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/btech/biotechnology', destination: '/guides/biotechnology-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/course/bba', destination: '/guides/bba-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/course/bca', destination: '/guides/bca-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/course/bba-llb', destination: '/guides/bba-llb-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/course/bhm', destination: '/guides/hotel-management-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/course/mca', destination: '/guides/mca-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/course/mba', destination: '/guides/mba-iem-uem', permanent: true },
      { source: '/iem/:campus(salt-lake|new-town|jaipur)/course/mtech', destination: '/guides/mtech-iem-uem', permanent: true },
      { source: '/exams/bitsat-2026', destination: '/exams/bitsat-2027', permanent: true },
      { source: '/exams/wbjee-2026', destination: '/exams/wbjee-2027', permanent: true },
      { source: '/exams/srmjeee-2026', destination: '/exams/srmjeee-2027', permanent: true },
    ];
  },
  // Image optimization for faster loading
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        // Admin-uploaded images (Supabase Storage bucket "public-images").
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Use modern formats for smaller file sizes
    formats: ["image/avif", "image/webp"],
    // Define device sizes for responsive images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    // Minimize layout shift with long cache
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },
  // Experimental optimizations
  experimental: {
    optimizeCss: true,
  },
  // Enable compression
  compress: true,
  // Production optimizations
  poweredByHeader: false,
  async headers() {
    const site = [
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      // Same-origin framing only: the admin preview frames public pages.
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
    ];
    const admin = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];
    // Later entries win for the same header, so admin rules come last.
    return [
      { source: "/:path*", headers: site },
      { source: "/admin/:path*", headers: admin },
      { source: "/admin", headers: admin },
      { source: "/api/admin/:path*", headers: admin },
    ];
  },
};

export default nextConfig;

