// Tiny helper shared by content.ts and records.ts (server-only: imports next/headers).
import { draftMode } from 'next/headers';

/**
 * True when the current request carries the admin-preview cookie (Next draftMode).
 *
 * Static-vs-dynamic (verified against next@16.1.3 source, server/request/draft-mode.js): reading
 * `draftMode().isEnabled` does NOT opt a route into dynamic rendering. During static generation
 * (prerender-legacy / prerender work units) it returns an empty, disabled DraftMode and does not
 * track dynamic usage; only `enable()` / `disable()` (the preview route handlers) are tracked.
 * A request that carries the `__prerender_bypass` cookie skips the prerender cache and is rendered
 * dynamically for that one request, and there `isEnabled` is true. Public visitors never have the
 * cookie, so they always get the static page. See docs/CMS.md ("Static pages and preview").
 */
export async function isDraftMode(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    // Outside a request scope (generateStaticParams, sitemap, build).
    return false;
  }
}
