# Deploying to Azure Static Web Apps

The site runs as a **static export** on Azure Static Web Apps Free, with the
three former API routes as managed Functions. This replaces the Container Apps
deployment documented in `DEPLOYMENT.md`.

| Concern | Service | Cost |
|---|---|---|
| Pages | Static Web Apps Free, global CDN | Always free — no expiry |
| API | SWA managed Functions (HTTP triggers) | 1M executions/month free |
| Database | Supabase free tier (session pooler) | Free, no expiry |
| Images | Azure Blob Storage | ~5 MB stored; pennies at most |
| CI | GitHub Actions | Free for public repos |

Live: <https://victorious-rock-0a7396100.7.azurestaticapps.net>

## Why this instead of Container Apps

Container Apps could not be both free and fast. Its free grant covers ~200 of
the ~730 hours in a month at 0.25 vCPU, so once real traffic keeps a container
warm the overage bills the student credit (~$14/month always-on). Running at
`minReplicas=0` avoided the cost but measured a **21.5 s cold start** — 2 s
replica assignment, 8 s image pull, 6 s container create, then Node boot.
Shrinking the image 35% (369 MB → 240 MB) moved the pull from 10 s to 8 s and
did not move the total, because the cost is platform scheduling, not image size.

A static export has no container, so both problems disappear at once.

## What the static constraint costs

- **No ISR.** Publishing content means rebuilding. This was already true —
  pages were prerendered and `DEPLOYMENT.md` said redeploying was how content
  went live.
- **No on-demand image optimization.** `next/image` runs with
  `unoptimized: true`, so Blob Storage holds exactly what browsers download.
  `scripts/migrate-images.ts` therefore resizes and re-encodes to WebP at upload
  (45 MB → 5.1 MB, −89%).
- **The YouTube feed is fetched at build time** and would otherwise freeze until
  the next code change, so the workflow rebuilds daily at 08:00 IST.
- **`redirects()` does not work.** See "Custom domain" below.

## Deploying

Push to `master`; `.github/workflows/azure-static-web-apps.yml` builds and
deploys. To deploy by hand from a clean tree:

```bash
npm ci && npm run build                    # static export -> out/
(cd api && npm ci && npm run build)        # esbuild bundle -> api/dist/
cp staticwebapp.config.json out/

TOKEN=$(az staticwebapp secrets list -n akash-talks-swa -g akash-talks-rg \
  --query "properties.apiKey" -o tsv)
npx @azure/static-web-apps-cli deploy ./out \
  --api-location ./api --deployment-token "$TOKEN" --env production
```

`staticwebapp.config.json` must be copied into `out/` — SWA reads it from the
deployed artifact root, not the repo root.

## Application settings

Set on the Static Web App (not in the repo). Configure with
`az staticwebapp appsettings set -n akash-talks-swa -g akash-talks-rg
--setting-names "KEY=value"`.

| Setting | Purpose |
|---|---|
| `DATABASE_URL` | Supabase **session pooler** URI |
| `PG_CA_CERT` | Contents of `certs/supabase-prod-ca-2021.crt` |
| `PG_POOL_MAX` | `3` |
| `NODE_ENV` | `production` |
| `ADMIN_EMAIL`, `RESEND_API_KEY` | Email notification |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Telegram notification |
| `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` | Sheets append |

**`PG_CA_CERT` carries the PEM inline rather than a path.** Supabase signs with
a private root that is not in Node's trust store, and `process.cwd()` inside a
Functions worker is not the app root, so the cwd-relative file path used by the
container build is unreliable there. The certificate is Supabase's published
public root, so holding it in an app setting leaks nothing. `db/index.ts` still
falls back to `PG_CA_CERT_PATH`/`certs/` for local scripts.

## Content updates

```bash
npm run db:seed        # after editing src/lib/data.ts (upserts on slug)
```

New images: drop them in `assets-source-images/`, then

```bash
DRY_RUN=1 npm run db:migrate-images   # preview sizes, uploads nothing
npm run db:migrate-images             # upload + rewrite public/image-map.json
npm run db:seed                       # rewrite DB paths to blob URLs
```

Then redeploy — the export bakes image URLs into the HTML.

## Custom domain

`akashtalks.in` is registered at **Hostinger** but its nameservers point at
**Vercel** (`ns1/ns2.vercel-dns.com`), so DNS records are edited in the Vercel
dashboard.

The apex→www redirect is issued by **Vercel**, not by this app — it answers 307
at the edge. The `redirects()` block in `next.config.ts` never fired in
production and has been removed: `output: export` ignores it, and being
host-based it cannot move into `staticwebapp.config.json`, whose route rules
match paths only.

The plan keeps the apex on Vercel purely for that redirect and moves only `www`:

| Host | Points at | Serves |
|---|---|---|
| `akashtalks.in` | Vercel (unchanged) | 307 → `https://www.akashtalks.in` |
| `www.akashtalks.in` | CNAME → SWA | The site |

Cutover, in order:

1. Verify the `*.azurestaticapps.net` URL end to end — pages, images, search,
   both forms.
2. Lower the `www` record's TTL to 300 s a day ahead.
3. **Remove `www.akashtalks.in` from the Vercel project** — otherwise Vercel
   keeps managing that record and will fight the change.
4. In Vercel DNS, point `www` at the SWA default hostname via CNAME.
5. Add the custom domain in Azure:
   `az staticwebapp hostname set -n akash-talks-swa -g akash-talks-rg \
   --hostname www.akashtalks.in`, then add the TXT validation record Azure
   returns. A free managed certificate is issued automatically.
6. Leave the apex on Vercel so the 307 survives.

Rollback is repointing the `www` CNAME back at Vercel, which is why the TTL is
lowered first.

Note the Free tier allows **2 custom domains**; this plan uses one.

## Free-tier limits worth watching

Quotas are hard cutoffs, not overage billing — exceeding one stops the site
being served rather than generating a bill.

- 100 GB bandwidth/month per subscription. Images are served from Blob Storage,
  not SWA, so they do not count here.
- 0.25 GB per deployment. The export is ~42 MB.
- 1M Function executions/month.
- No SLA.
