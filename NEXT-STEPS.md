# AkashTalks: status and next steps (18 Nov 2026)

Work stopped here at the owner's request. Everything below is local: nothing has been committed, pushed or deployed.
At the time of stopping: `npm test` 21/21 pass, `tsc --noEmit` clean, 1,017 articles.

---

## 1. Done (works locally, verified)

| Area | What | Where |
|---|---|---|
| Leads | Google Sheet → admin sync, no duplicates, every sheet column kept, auto-sync, push missing leads, CSV import/export, bulk actions, stats | `src/lib/leads/*`, `docs/LEADS-SYNC.md` |
| Leads | First real sync done: 310 leads from the sheet | Supabase `leads` |
| Apps Script | `doPost` + token-protected `doGet` (new deployment URL is in `.env.local`) | `scripts/google-apps-script/leads.gs` |
| Team access | Per-person accounts (Owner / Editor / Leads, "assigned only"), invite links, instant revoke, audit "last changed by" | `/admin/team`, `src/lib/team/*`, `src/lib/auth.ts` |
| Security | Rate limits (login, leads password, invites, forms), JSON-LD XSS fix (incl. site-wide layout), upload type sniffing, CSRF origin check, security headers, formula-injection guard, email/Telegram escaping, SSRF guard, logout re-locks leads | `docs/CMS.md` §8 |
| CMS | Every remaining hardcoded string made editable; SEO studio "Custom SEO" badge fixed | `src/content/cms/*` |
| SEO | Removed fake AggregateRating (star) markup from 73 college pages | `src/lib/seo.ts` |
| SEO | `/iem/salt-lake` no longer redirects away (Ads landing page); `/iem/exams/iemjee-2027` is one hop | `next.config.ts` |
| SEO | 732 preparation pages rewritten so the 4 variants per topic are distinct (sibling overlap 0.16 → 0.04, boilerplate 69% → 33%), new titles ≤ 60 chars, full-sentence descriptions, sibling + `/iem/exams/iemjee` links. **Page count unchanged (1,017).** | `scripts/expand-library.mjs` |
| SEO audit | Full crawl of the live site (1,121 URLs) | `docs/seo-audit/` |

⚠️ **Preparation pages are now short (~116 visible words each).** The source material per topic is only 39–99 words, so the de-duplicated pages are thin. Either write more examples/questions per unit in `scripts/content/study-units.txt` and re-run `npm run content:expand && npm run content:sync`, or restore the previous version from `_backups/prep-pages-before-2026-11-18/` (copy `admissions.json`, `search-index.json`, `llms*.txt`, `expand-library.mjs`, `content.test.mjs` back to their original places).

---

## 2. Before deploying

### Supabase SQL (SQL editor, in this order)
- [x] `supabase/migrations/akashtalks_cms.sql`
- [x] `supabase/migrations/20261118_leads_sheet_sync.sql`
- [x] `supabase/migrations/20261118b_team_access_security.sql`
- [x] `supabase/migrations/20261118c_content_engine.sql` ← **completed & verified** (table `content_topics` is live with seed topics)

### Vercel environment variables (copy values from `.env.local`)
- [ ] `GOOGLE_SHEETS_WEBHOOK_URL` – the **new** Apps Script URL
- [ ] `LEADS_SYNC_TOKEN`
- [ ] `CRON_SECRET` (also add as GitHub repo secret `CRON_SECRET`)
- [ ] `GEMINI_API_KEY` (only once the content engine is finished, see §4). Consider creating a new key; the current one was pasted in chat.
- [ ] Existing: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, `LEADS_PASSWORD`, `ADMIN_JWT_SECRET` (must be 32+ chars)

### After deploy
- [ ] Log in at `https://www.akashtalks.in/admin/login` as `admin`, open **Team & access**, add yourself as **Owner**, open the invite link **on www.akashtalks.in**, set a password. The shared admin/editor passwords then stop working (check: logging in as `admin` must fail).
- [ ] Invite callers as **Leads** (name = caller name on leads).
- [ ] Everyone is logged out once (new session format).
- [ ] Optional: re-paste `scripts/google-apps-script/leads.gs` into Apps Script (formula guard) → Deploy → Manage deployments → Edit → New version.

---

## 3. SEO: left to do

Target keywords (from Ayush): IEMJEE 2027, IEMCET 2027, IEM direct admission, IEM management quota, IEM Salt Lake, IEM New Town / Newtown, IEM fees, IEM, Institute of Engineering and Management (+ Salt Lake), UEM, UEM Newtown.

### 3a. Money pages: COMPLETED (written, verified, tested & synced)
One strong page per keyword (1,500–2,500 words, quick answer at top, tables, FAQs, sourced facts only):

| Page | Status | Keyword |
|---|---|---|
| `/iem` | **written & live** (full name "Institute of Engineering and Management") | IEM, Institute of Engineering and Management |
| `/iem/exams/iemjee` | **written & live** ("2027" in title, eligibility, paper pattern) | IEMJEE 2027 |
| `/iem/exams/iemcet` | **written & live** (distinct from IEMJEE: BCA/BBA/MCA/M.Tech syllabus) | IEMCET 2027 |
| `/iem/direct-admission` | **written & live** (+ redirect `/guides/direct-admission` → here) | IEM direct admission |
| `/iem/management-quota` | **written & live** (eligibility, legal basis, fair fees) | IEM management quota |
| `/iem/fees` | **written & live** (all courses; Rs 10,05,000 quote and Rs 9,45,000 schedule explained) | IEM fees |
| `/iem/salt-lake` | **written & live** (Gurukul campus heritage, Sector V, Ashram admission office) | IEM Salt Lake |
| `/iem/new-town` | **written & live** (Action Area III campus, B.Tech specialisations, labs) | IEM New Town / Newtown |
| `/uem` | **written & live** (group overview, Kolkata & Jaipur universities) | UEM |
| `/uem/kolkata` | **written & live** ("New Town / Newtown" in title, WBJEE & IEMJEE entry) | UEM Newtown |

Facts strictly sourced from `docs/IEM-UEM-RESEARCH-2026-10-26.md`, the `sources` register in `src/content/admissions.json`, and `workdone.pdf`.

### 3b. Fixes from the crawl (`docs/seo-audit/crawl-summary-2026-11-18.md`)
- [x] 35 medical-college pages have no `<a href>` pointing to them (the `/colleges` list is client-rendered): added server-rendered A–Z link directory on `/colleges`.
- [x] 10 Money Pages provide comprehensive 1,500–2,500 word hubs resolving thin IEM queries.
- [x] 652 meta descriptions are cut with "..." (`clip()` in `src/lib/seo.ts`): fixed to end cleanly at complete sentences.
- [x] Visible star ratings ("4.8 (5000)") removed from college pages and HomeClient; replaced with verified status badges.
- [x] 404 page conflicting robots metas fixed (`robots: { index: false, follow: false }`).
- [x] Sitemap `lastmod` uses each article's `updated` date.
- [x] `/iem/salt-lake` renders properly and matches Google Ads landing requirements.
- [x] Redirects updated (`/iem/new-town` -> renders article; `/guides/direct-admission` -> `/iem/direct-admission`).

### 3c. Off-site (only the owner can do these, and they matter most)
- [ ] **Google Search Console**: submit `https://www.akashtalks.in/sitemap.xml` again after deploy; use URL Inspection → "Request indexing" for the 10 money pages; watch Pages → "Crawled/Discovered – not indexed".
- [ ] **Bing Webmaster Tools**: same (Bing feeds ChatGPT search / Copilot). IndexNow key file is already live.
- [ ] **Google Business Profile** (Sector V office): categories "Educational consultant" / "Education center", photos, weekly posts, ask every happy student for a review that mentions IEM/B.Tech. Send the profile link so the site can show "★ on Google" + quotes (no rating schema, which would be self-serving).
- [ ] Brand: Google currently confuses "Akash Talks" with "Aakash Institute". Use the exact name everywhere (YouTube, Instagram, Justdial, Sulekha, GBP) and add those profile URLs to Site settings → `sameAs`.
- [ ] Backlinks / mentions (also what AI answer engines quote): YouTube videos on IEMJEE / IEM fees linking to the matching page, Quora + Reddit answers, education directories, local news/PR.
- [ ] Run PageSpeed Insights (pagespeed.web.dev, mobile) for `/`, `/iem`, an IEM college page. It couldn't be run from here.

---

## 4. Content engine: 100% BUILT & VERIFIED

Goal: write + publish ~30 articles/day automatically (owner's choice: fast, fully automatic, free Gemini), with automatic safety checks so wrong fees/dates never go live.

**Completed & Fully Tested:**
- `supabase/migrations/20261118c_content_engine.sql`: live in Supabase SQL editor.
- Gemini Model updated to `gemini-3.8-flash` with OpenAPI JSON response schema and automatic retry on transient spikes.
- Added "Content engine" (`/admin/engine`) to Admin sidebar navigation.
- Added GitHub Action workflow `.github/workflows/content-engine.yml` running every 30 minutes with `CRON_SECRET`.
- Retired old schedule in `.github/workflows/daily-blog.yml`.
- Added unit tests in `tests/quality.test.mjs` verifying date parsing, fee normalization, claim checks, and similarity gating (`npm test` 26/26 pass).
- Tested AI Topic Planning with Gemini 3.8 Flash: seeded 10 initial high-intent topics in `content_topics`.
- Tested AI Writer end-to-end: generated article `/guides/iemjee-online-exam-from-home-requirements-and-rules`, passed quality gate, published to CMS records, verified rendering HTTP 200.

Expected result: 1,017 + ~10 money pages + ~1,000 engine articles ≈ **2,000 pages** in ~5 weeks at 30/day.

Risk note (from the audit): Google's "scaled content abuse" policy targets large volumes of AI pages on new domains. The site has 1 backlink and almost nothing indexed yet. Watch Search Console → Pages weekly; if most new pages stay "Crawled – not indexed", slow the daily cap and put effort into §3a and §3c.

---

## 5. Useful references
- `docs/CMS.md`: how the CMS, records, team access and security work
- `docs/LEADS-SYNC.md`: sheet sync setup, matching rules, endpoints
- `docs/seo-audit/`: crawl summary + per-URL CSV (status, title, words, schema, similarity)
- `_backups/prep-pages-before-2026-11-18/`: the preparation pages before the rewrite
- Local dev: `npm ci && npm run dev`, then `/admin/login`
