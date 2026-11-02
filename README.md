# Akash Talks

online

Next.js 16 application with the existing college directory and lead integrations, plus a 1,015-page IEM/UEM admission, course-decision and exam-preparation library and blog.

This delivery is local only. See [the SEO setup and operating notes](docs/SEO-SETUP.md), [the primary-source research](docs/IEM-UEM-RESEARCH-2026-10-26.md) and [verification evidence](docs/VERIFICATION.md).

## Local development

```bash
npm ci
npm run dev
```

## Content and verification

```bash
npm run content:sync
npm test
npm run lint
npm run typecheck
npm run build
npm run start -- --hostname 127.0.0.1 --port 3189
```

With that local production server running, `npm run verify:local` checks the complete canonical sitemap inventory. `TEST_ORIGIN` can select a different local origin.

Author content in `src/content/admissions.json`; metadata, pages, source links and sitemaps derive from it. The generated search/LLM files are refreshed with `content:sync`. External services require real environment configuration; `.env.example` lists the existing integration variables. No secrets are supplied.

## Page inventory and reproducible expansion

`docs/PAGE-INVENTORY.csv` lists all 1,015 editorial paths. The local sitemap inventory has 1,119 canonical URLs including the pre-existing catalogue and directory pages. `npm run content:expand` rebuilds the checked expansion inputs; then run `npm run content:sync` to update search and LLM formats. See `docs/IEM-EXPANSION-SOURCES.md` for curriculum-reference scope.

currently live at www.akashtalks.in
