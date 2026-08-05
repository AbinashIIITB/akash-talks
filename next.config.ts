import type { NextConfig } from "next";
import path from "path";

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
  // Emit a self-contained server bundle so the Docker image for Azure Container
  // Apps stays small and doesn't need node_modules at runtime.
  output: "standalone",
  // Without this, Next walks up and picks a parent directory containing another
  // lockfile as the workspace root, and nests the standalone output under the
  // project's relative path (.next/standalone/Downloads/akash-talks/server.js),
  // which breaks the Dockerfile's COPY and CMD paths.
  outputFileTracingRoot: path.join(__dirname),
  // Trim dead weight from .next/standalone. Every byte here is pulled on each
  // Container Apps cold start (the app runs at minReplicas=0), and the image
  // pull measured 10 s of a 19.4 s cold start.
  //
  //  - typescript (19 MB) is only needed to compile this .ts config at build time.
  //  - @img/*-linux-x64 are the glibc libvips builds (16 MB). The runtime image is
  //    node:22-alpine, which is musl, so sharp always loads the linuxmusl variant
  //    and these can never be dlopen'd. Both the binding and its libvips are
  //    excluded together so neither is left referencing a missing half.
  outputFileTracingExcludes: {
    "*": [
      "node_modules/typescript/**",
      "node_modules/@img/sharp-libvips-linux-x64/**",
      "node_modules/@img/sharp-linux-x64/**",
    ],
  },
  // SEO: Consistent URL format (no trailing slashes)
  trailingSlash: false,
  // SEO: Redirect non-www to www for domain consolidation
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'akashtalks.in' }],
        destination: 'https://www.akashtalks.in/:path*',
        permanent: true,
      },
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
      ...getBlobHostname(),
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
