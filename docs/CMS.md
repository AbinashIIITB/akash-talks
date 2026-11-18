# AkashTalks CMS: how it works

The public website renders the bundled content exactly as before. The admin panel (`/admin`) stores edits in
Supabase and the website overlays them on the bundled content. With no database the site is unchanged and the
admin shows "Database not connected yet" on save.

## 1. Turn it on (one time)

1. In Supabase: **SQL Editor -> New query**, paste `supabase/migrations/akashtalks_cms.sql`, **Run**. It is idempotent (safe to re-run).
   It creates `site_content`, `site_content_versions`, `site_records`, `site_record_versions`, `leads`, turns Row Level
   Security on for all of them (no public policies: only the server key can read or write), and creates the public-read
   storage bucket `public-images`.
2. Set these on the host (and in `.env.local` for local work). See `.env.example` for comments.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only. Bypasses RLS. Never expose it |
| `ADMIN_PASSWORD` | Login `admin` (full access) at `/admin/login` |
| `EDITOR_PASSWORD` | Optional login `editor` (content only) |
| `ADMIN_JWT_SECRET` | Signs the admin session cookie (`openssl rand -hex 32`) |
| `LEADS_PASSWORD` | Second password that unlocks the Leads screen (8 hours per browser) |

3. Redeploy. Until both Supabase variables exist, every write returns HTTP 503 with
   `Database not connected yet: add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then run supabase/migrations/akashtalks_cms.sql`.

## 2. Data model

- **Content documents** (`site_content`, keys in `src/content/cms/*`): page text, navbar, footer, SEO. The site renders the
  document's `defaults` deep-merged with the stored `data` (`src/lib/cms/content.ts`).
- **Records** (`site_records`, collections in `src/collections/*`): colleges, medical colleges, exams, articles, sources.
  Keyed by `(collection, id)` where id is the slug (colleges, exams), the path (articles, e.g. `/guides/x`) or the key (sources).
  - Row for a bundled id: `data` holds only the **diff** against the bundled record (`diff()` in `src/lib/cms/merge.ts`), deep-merged
    over it at read time (objects merge, arrays and scalars replace).
  - Row for an unknown id: a **new record** (`data` = the full record). A new record created in the admin is a draft until published.
  - `status = 'hidden'` removes the record from pages, listings, sitemaps, feed and search. Setting it back restores it.
  - `draft` is visible only in admin preview.
  - "Revert" deletes the row (back to bundled; a new record is deleted). Every publish appends a row to the `*_versions` table; restoring a
    version copies it into the draft.
- Limitation shared with the merge: a field cannot be *removed* from a bundled record, only emptied (`''`, `[]`).

Read API (server only, never throws, bundled data when there is no database): `src/lib/cms/records.ts`
(`getCollection`, `getRecordById`, `getRecordIds`, plus `getPublishedCollection` for outputs that must never show drafts).
Writes: `src/lib/cms/records-store.ts`; HTTP: `src/app/api/admin/records/**`.
Caching: a 5 second per-instance cache on `globalThis` plus React `cache()` per request; cleared after every write.

## 3. Static pages and preview (decision)

Pages stay **static** (1,000+ article pages, prerendered at build). Verified against `next@16.1.3`
(`node_modules/next/dist/server/request/draft-mode.js`): calling `draftMode()` and reading `isEnabled` in a statically
generated page does **not** opt it into dynamic rendering. During prerender it returns a disabled draft mode with no dynamic
tracking; only `enable()`/`disable()` (the `/api/admin/preview` handlers) are tracked as dynamic. A request that carries the
`__prerender_bypass` cookie skips the prerender cache and is rendered on demand for that request, where `isEnabled` is true and
`content.ts` / `records.ts` return drafts. Visitors never have the cookie, so they always get the static HTML. The check lives in
`src/lib/cms/draft.ts` (`isDraftMode()`, which also returns false outside a request, e.g. `generateStaticParams`).
No dedicated preview route is needed.

In preview, hidden records are still returned by `getRecordById` (so an editor can preview them) but not listed by `getCollection`.

### How edits reach the live static pages

After each write the store clears its cache and calls `revalidatePath` for: the record's public path, the collection listings
(`/colleges`, `/exams`, `/guides`, `/guides/page/[page]` (type `page`), `/blog`, `/sitemap`, `/sources`), `/sitemap.xml`, `/sitemaps`
(type `layout`: tags every `/sitemaps/[section]` handler, since dynamic route handlers are matched through their parent layout tag),
`/feed.xml`, `/api/search-index` and `/`. Source edits additionally revalidate every article route (`/guides/[slug]`, `/blog/[slug]`,
`/iem/[[...slug]]`, `/uem/[[...slug]]`, type `page`). Content-document writes keep calling `revalidatePath('/', 'layout')`.
Unknown ids render on demand (`dynamicParams = true` on the record routes) and still 404 when the record does not exist.

## 4. Runtime-derived outputs (no rebuild needed)

`src/lib/cms/site-data.ts` feeds the pure generators with merged **published** records (falls back to bundled data when a collection is empty):

- `/sitemap.xml`, `/sitemaps/[section]` (`src/lib/sitemap-data.ts` stays pure: it takes an optional `SitemapInput`), `/feed.xml`,
  `/api/search-index`: `force-static`, `revalidate = 3600`, plus on-write revalidation.
- `/api/indexnow`: the allow-list is the bundled URLs plus the runtime URLs; with no body it submits the runtime list.
- Navbar search (`src/hooks/useSearch.ts`) uses the bundled `search-index.json` at once and swaps to `/api/search-index` after the first query.
- Not live-updated: `public/llms.txt`, `public/llms-full.txt` and `src/content/search-index.json` (static files, rebuilt at build time, below).

## 5. How builds pull content

`npm run build` runs `prebuild` first: `node scripts/cms-pull.mjs && node scripts/content-sync.mjs`.

- `cms-pull.mjs` reads published `site_records` rows for `articles` and `sources` over the Supabase REST API (service key), merges them
  into `src/content/admissions.json` (edited records merged, new published records appended; table rows converted back from the admin
  `{cells}` shape), then `content-sync.mjs` regenerates `search-index.json` and `public/llms*.txt`.
- No Supabase variables, or any network/table error: it prints `Supabase not configured, keeping bundled content` (or a warning) and exits 0.
  A build never fails because the CMS is down.
- Drafts never reach a build. Hidden bundled articles stay in the file (they are removed at runtime) so un-hiding is lossless; they remain
  in `llms*.txt` until deleted from the file. Hidden new records are skipped.
- Colleges, medical colleges and exams are runtime-only overrides (`src/lib/data.ts` is never rewritten).
- Running `npm run build` locally with the variables set rewrites `admissions.json`, `search-index.json` and `public/llms*.txt` in your working tree.
  `npm test` compares them with each other, so it keeps passing; restore from your backup if you want the original files back.
- Redirects in `next.config.ts` run before routes: a new article whose path equals a redirect source will be shadowed.

## 6. Leads

`/api/contact` and `/api/counselling` fan out to Google Sheets, email, Telegram, Zoho, Attio and Supabase (`leads` table). The
Supabase insert is best-effort; the request fails only when both the sheet and Supabase fail. The Google Sheet is the source of
truth and is synced into `leads` without duplicates: see [LEADS-SYNC.md](LEADS-SYNC.md) (setup, matching rules, endpoints).
Admin: `/admin/leads` (behind `LeadsGate`). Every call needs the admin session **and** the Leads unlock cookie
(otherwise `403 {"error":"LEADS_LOCKED"}`). Statuses: New, Contacted, Interested, Admitted, Closed.

## 7. Admin records API (summary)

All require the admin session; `[id]` is URL-encoded (article ids contain slashes).

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/records` | `{ collections: {key,title,singular,count,edited}[], dbConnected }` |
| GET | `/api/admin/records/[c]?q=&page=&size=&sort=updated&filter=` | filter: `all\|published\|edited\|drafts\|hidden\|new`, a path root (`/guides`), or a category/type/stream/state value |
| POST | `/api/admin/records/[c]` | `{ data, publish? }`: new record, draft unless `publish: true`; 409 if the id exists |
| GET / PUT | `/api/admin/records/[c]/[id]` | PUT `{ data (full record), mode: 'draft'\|'publish' }`; 422 `{ error, fields }` on invalid publish |
| POST | `.../[id]/status`, `/discard`, `/revert` | `{ status }`, drop draft, delete row |
| GET / POST | `.../[id]/versions`, `.../versions/[vid]` | list; restore into draft |

Articles must match `^/(iem|uem|guides|blog)(/[a-z0-9-]+)*$`, may not use the reserved `/guides`, `/blog` or `/guides/page/*`, and need a unique title.
Content-document API (`/api/admin/content/**`) is unchanged, and returns the same 503 message without Supabase.

## 8. Team accounts and security

Run `supabase/migrations/20261118b_team_access_security.sql` (after the leads migration).

- **Accounts** (`admin_users`): an owner adds people on **Team & access** (`/admin/team`) with a role and gets a one-time invite
  link (7 days, token after `#` so it never reaches logs). The person sets a password (10+ characters, scrypt-hashed).
  - Owner: everything. Editor: website content only. Leads: Leads page only, optionally "assigned only" (caller = their name).
  - Delete, import, export and "add to sheet" on Leads are owner-only. Every lead change records `updated_by`.
  - Disabling, removing, changing a role, "Sign out" or "Reset password" ends that person's sessions immediately
    (`session_version`, checked against the database on every request).
- **Shared passwords** (`ADMIN_PASSWORD` user `admin`, `EDITOR_PASSWORD` user `editor`) only work until the first owner account has a
  password. Use them once to create your own owner account. `ADMIN_JWT_SECRET` (32+ characters) is required.
- **Rate limits** (`rate_limit_hit`, Postgres, shared by all instances; in-memory fallback if the DB is unreachable):
  login 10 per IP and 8 per account per 15 min; Leads password 5 per IP per 15 min; invites 10 per IP per 15 min;
  lead forms 5 per IP per 10 min, 20 per IP per day, 4 per phone number per day.
- **Other protections**: cross-site writes to `/api/admin/*` are rejected (Origin check in `src/proxy.ts`); admin pages cannot be
  framed; JSON-LD is escaped; uploads must really be JPG/PNG/WebP/AVIF/GIF (checked by content, 8 MB max, also enforced on the
  bucket); form input is trimmed, capped and neutralised before it reaches the sheet (no formulas), email (HTML-escaped) or Telegram;
  sheet imports only fetch Google URLs.
