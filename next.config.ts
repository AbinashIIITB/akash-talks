import type { NextConfig } from "next";

// Azure Blob Storage host that serves college/exam imagery. Read from env so the
// storage account can differ per environment without a code change.
const getBlobHostname = () => {
  const url = process.env.NEXT_PUBLIC_BLOB_PUBLIC_URL;
  if (!url) return [];
  try {
    const hostname = new URL(url).hostname;
    return [{ protocol: "https" as const, hostname, pathname: "/**" as const }];
  } catch {
    return [];
  }
};

const nextConfig: NextConfig = {
  // Emit a fully static site: every page is prerendered at build time and served
  // from the Static Web Apps CDN, so there is no server, no cold start, and no
  // compute cost. Publishing content means rebuilding.
  output: "export",
  // SEO: Consistent URL format (no trailing slashes)
  trailingSlash: false,
  // NOTE: the non-www -> www redirect that used to live here has been removed.
  // `redirects()` requires a server and is silently ignored by `output: export`
  // (Next warns: "rewrites, redirects, and headers are not applied when
  // exporting"). Because it is host-based rather than path-based, it also cannot
  // move into staticwebapp.config.json, whose route rules match paths only.
  // It has to be handled at the DNS/registrar layer — see DEPLOYMENT.md.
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
      ...getBlobHostname(),
    ],
    // Static export ships to a CDN with no Next image optimizer behind it, so
    // /_next/image URLs would 404. Serve the blob originals directly instead —
    // which is why scripts/migrate-images.ts resizes and re-encodes to WebP at
    // upload time rather than relying on on-demand optimization.
    unoptimized: true,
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
    // Static generation worker count. Left to Next's default (~CPU count) locally.
    // The Docker build sets NEXT_BUILD_CPUS=2: under amd64 emulation, 9 workers
    // each resolving DNS and opening pooler connections at once caused transient
    // EAI_AGAIN failures and crowded Supabase's 15-client limit.
    ...(process.env.NEXT_BUILD_CPUS ? { cpus: Number(process.env.NEXT_BUILD_CPUS) } : {}),
  },
  // Enable compression
  compress: true,
  // Production optimizations
  poweredByHeader: false,
};

export default nextConfig;
