# Akash Talks: local SEO, GEO/AEO and paid-traffic foundation

Updated 26 October 2026. Local source delivery only, per the founder's instruction. No publishing, campaign activation, account changes or search-engine submissions were performed.

## What is implemented

- 1,015 published content records: the retained 85 guides/blog articles, 120 programme decision guides, 78 engineering comparison worksheets, and 732 original preparation pages across 183 teaching units. The pre-existing college/medical/exam catalogue remains available. The complete path/title/source inventory is `PAGE-INVENTORY.csv`.
- IEM Salt Lake, New Town/UEM Kolkata and UEM Jaipur identity and fee boundaries; 20 original programme overview guides plus 120 programme decisions and 78 comparisons; 25 original exam guides plus 732 learning pages; eligibility, admission, comparison, hostel, scholarship and placement evidence.
- Visible primary-source links, editorial authorship, review dates and an independent-publisher disclosure. Dated 2026 evidence is not relabelled as a verified 2027 promise. Course-specific conflicts remain explicit.
- Server-rendered articles, unique titles/descriptions, self-canonicals, Open Graph/Twitter images, Article/BlogPosting, WebPage, BreadcrumbList, CollectionPage/Blog and publisher graph IDs. Structured data uses the same content shown to readers; no manufactured ratings, college affiliation or FAQ rich-result promises.
- Sitemap index at `/sitemap.xml`, topic inventories at `/sitemaps/core-1.xml`, `/sitemaps/guides-1.xml`, `/sitemaps/blog-1.xml` and `/sitemaps/preparation-1.xml`, plus a human sitemap. Automatic partitioning at 2,000 URLs per inventory. Real content dates are retained.
- `/robots.txt` permits public pages and rendering assets; lead/API and admin paths are excluded from crawling. Robots is not an access-control system.
- `/llms.txt` is a concise directory and `/llms-full.txt` is a complete, sourced Markdown reading format, generated from the same catalogue. They are optional consumer conveniences; Google does not use them as ranking mechanisms.
- Blog index, 10 complete posts, RSS feed at `/feed.xml`, feed autodiscovery, source register and editorial policy.
- Searchable guide directory with 60-record server-rendered pages, 17 crawlable library pages, full-library category/search filtering and an empty state; existing site search includes the new guides using a compact index. Navigation, homepage links, related articles and hub topic lists make the library crawlable.
- The existing college directory now returns meaningful server HTML, including filtered query views, instead of only a loading skeleton.
- True 404/noindex for unknown content, permanent redirects for equivalent legacy IEM/exam/course pages, and removal of the old 10,080-permutation generator. Unsupported rank/location combinations no longer return thin indexable content.
- Budget planner using the scoped Kolkata 2026 fee reference and user-supplied living costs, separating refundable deposits from nonrefundable cost.
- Self-hosted original Inter font with OFL license, responsive campus images, asynchronous analytics loading, skip navigation, keyboard focus, readable source/table layouts and no automatic enquiry popup on reading pages.

## Paid traffic and conversion semantics

The archive's GA4, Google Ads and lead-provider integrations are retained. IEM, UEM, guide, blog and tool engagement are grouped separately. A counselling CTA is an engagement event; phone/WhatsApp/email clicks remain engagement, not completed Ads leads. Successful form responses trigger the existing lead conversion path. Article counselling links carry the known guide into the contact form and submitted enquiry context.

No real lead, notification, Google Ads conversion receipt, Google Sheets row, Zoho record or paid campaign was created during local verification. The extracted archive contains no production environment configuration. The existing forms require the Google Sheets variables to persist submissions. Use `.env.example` as the configuration reference and `npm run check:env` for presence-only checks; configuration presence is not provider verification. The GA4/Ads IDs in the original code are defaults, not proof that the intended Ads account/conversion action is correct.

## Maintaining the 1,015-page library

The code has no fixed content-count ceiling. Add a complete record to `src/content/admissions.json`; the appropriate route, metadata, article schema, guide directory, related links and sitemap are derived from it. Keep `path`, unique title/summary, category, publication/review dates, substantive sections, source IDs, related paths and any real FAQs together. Run `npm run content:sync` to refresh the compact search index and both LLM files. Blog records use `/blog/<slug>`; other supported roots are `/iem`, `/uem` and `/guides`.

Scale with new evidence and distinct student outcomes: original worked exercises grouped into useful lessons, current programme curriculum comparisons, dated notice archives, permissioned campus interviews, documented visit reports and independently sourced programme-level outcomes. Consolidate overlapping tasks; the shared application, hall-ticket, result, calendar and counselling guides intentionally serve both exams. Do not recreate city × branch × keyword permutations, unverified cutoffs, invented local offices or future-year dates just to reach a count.

The course expansion is retained in `docs/course-expansion.json`. The 183 independently authored teaching units live in `scripts/content/study-units.txt`; `npm run content:expand` compiles the 732 concept/example/practice/error-clinic pages and merges the 198 programme decisions/comparisons with the original 85. Run `npm run content:sync` afterward. The compiler validates its count, known sources and related paths. It deliberately refuses an unexpected base inventory to avoid silently deleting subsequent editorial work.

## Verification

- `npm test`: nine checks covering the 1,000–2,000 publication-count requirement, directory partition coverage, expansion material, content integrity, unique bodies/routes/titles, source/related-link coverage, metadata/schema, budget arithmetic, generated-file parity, IndexNow authorization/failure semantics, and engagement-vs-lead analytics separation.
- `npm run lint`: no errors; retained legacy warnings are recorded in `output/lint.txt`.
- `npm run typecheck` and `npm run build`.
- `npm run verify:local`: production HTTP crawl of every sitemap URL, canonical/indexability/H1/title/JSON-LD checks, RSS, LLM files, robots, image dimensions, unknown-route 404s, legacy redirects, contextual contact and IndexNow authorization. Uses `TEST_ORIGIN` or `http://127.0.0.1:3189`.
- Local evidence: `output/local-verification.json`, `output/tests.txt`, `output/build.txt`, `output/lint.txt`, `output/types.txt` and `output/playwright/`.

## Separate external steps after an authorised deployment

1. Confirm the serving version and inspect the public canonical host, pages, rendering assets, sitemap, RSS and LLM files through the actual CDN.
2. Verify the correct Search Console and Bing properties. Add the provided verification tokens only when issued by those services; submit the sitemap and inspect representative live URLs. None of these account-level actions can be completed by local source changes.
3. Use the existing authenticated IndexNow endpoint only after the key file is publicly reachable. `INDEXNOW_SUBMIT_SECRET` protects it; a successful response reports upstream acceptance, never indexing. It is not a Google submission API.
4. Validate the real form persistence and approved notification/CRM destinations in the actual environment, then confirm the intended GA4/Ads events and conversion action. No fake production submissions are included here.
5. Measure impressions, query coverage, qualified enquiries and actual conversions. Neither code, page count, structured data, LLM files nor ads can guarantee all-query ranking or AI citations.

Primary guidance: [Google AI optimisation](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [sitemap documentation](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [structured-data policy](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [IndexNow](https://www.indexnow.org/faq). Full college/exam citations are in `IEM-UEM-RESEARCH-2026-10-26.md` and the site's source register.

## Expansion evidence

The final local production build generated 1,138 static routes. All 1,119 canonical URLs in the sitemap inventory passed HTTP, title, H1, canonical, indexability and JSON-LD checks. The difference between content-record count, directory pages, pre-existing site pages and build routes is intentional and recorded separately. Nine tests pass; TypeScript passes; ESLint has no errors and the same 16 legacy warnings. No browser/computer-use interaction was used in this expansion.

Preparation pages are original instructional material, not official IEM examination papers, an exhaustive certified syllabus or a claim of predicted weightage. Official syllabus references establish their preparation context, with cycle limits shown in source scopes. College facts retain their original campus/programme/year limits.
