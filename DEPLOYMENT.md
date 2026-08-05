# Deploying to Azure (Azure for Students)

Target architecture, chosen to stay inside the free allowances of an Azure for
Students subscription ($100 credit, no credit card):

| Concern | Service | Cost |
|---|---|---|
| App | Azure Container Apps, scale-to-zero | Free grant: 180k vCPU-s + 360k GiB-s + 2M req/month, **always free** |
| Database | **Supabase** free tier (session pooler) | Free, no expiry. DB is ~11 MB of the 500 MB limit |
| Images | Azure Blob Storage (`images` container, anonymous blob read) | 5 GB free for 12 months; the site uses ~44 MB |
| Image registry | GitHub Container Registry | Free |

## Why these choices

**Not App Service.** The free F1 tier supports neither custom domains nor
TLS certificates — it cannot serve `akashtalks.in`. Custom domains need Basic B1
or higher, which is not free.

**Not Azure Container Registry.** ACR has no free tier; Basic is ~$5/month
(~$60/year, more than half the student credit). GHCR is free.

**The Container Apps environment is shared, and its name is not fixed.** Azure
caps this subscription at one Container Apps environment per region, so
`scripts/azure-provision.sh` reuses whichever one already exists instead of
creating its own (see `azure-provision.sh:117-126`). Today that is
`mailhelper-env` in resource group **`mailhelper`** — note the app itself lives
in `akash-talks-rg`, a different resource group, which Azure permits. Never
hardcode the environment name in a command; resolve it by region with
`az containerapp env list`, the way `azure-deploy.sh:18-20` does.

**Scale-to-zero + ISR.** The Container Apps free grant covers roughly 200 of the
~730 hours in a month at 0.25 vCPU. Running always-on costs about $14/month
(~$168/year), which exceeds the $100 credit. Instead the app runs with
`minReplicas=0` and every page is prerendered with `revalidate = 3600`
(set in `src/app/layout.tsx`), so almost no request needs live compute.

Tradeoff: the first request after an idle period pays a cold start. Measured at
**21.8 s** against the deployed app (warm requests are 0.26–0.58 s). Re-measure
before the cutover: Vercel serves the domain today with no cold start, so a
22-second first paint would be a visible regression. To remove it, set
`MIN_REPLICAS=1` in `scripts/azure-deploy.sh` — no image rebuild required, but
it costs ~$14/month, which the $100 student credit covers for about 7 months.

**Supabase instead of Azure Postgres.** Azure's managed PostgreSQL free grant
lasts 12 months and does not reset on student-subscription renewal (~$12–15/month
after). Supabase's free tier has no such expiry, and this database is ~11 MB
against a 500 MB limit. The query layer is plain SQL over `pg`, so switching
hosts is only a `DATABASE_URL` change.

## Supabase specifics that will bite you

**Use the session pooler, never the direct connection.** The free tier has no
IPv4 address for direct connections, so Container Apps cannot reach it. The host
looks like `aws-1-ap-south-1.pooler.supabase.com`.

**TLS uses a private CA.** Supabase signs certificates with "Supabase Root 2021
CA", which is not in Node's trust store, so `pg` fails with
`SELF_SIGNED_CERT_IN_CHAIN`. Rather than disabling verification, the root cert is
pinned at `certs/supabase-prod-ca-2021.crt` and loaded by `db/index.ts`. That file
must ship inside the container — the Dockerfile copies it. It expires in 2031.
(`psql` connects without it because libpq's `sslmode=require` does not verify.)

**The pooler allows only 15 concurrent clients.** `next build` prerenders with ~9
parallel workers, each with its own pool, so `npm run build` sets `PG_POOL_MAX=1`.
Raising it can break builds with `EMAXCONNSESSION`.

**Projects pause after 7 days with zero requests.** Live traffic plus hourly ISR
revalidation prevents this, but a paused project returns errors until manually
resumed.

**No backups on the free tier.** Acceptable here because the dataset is
reproducible: `npm run db:seed` rebuilds everything from `src/lib/data.ts`. The
only non-reproducible table is `contact_submissions`, and those leads are already
mirrored to Google Sheets, email, and Telegram.

## First-time setup

```bash
# 1. Sign in
az login

# 2. Provision Azure resources (resource group, Blob storage, Container Apps env)
./scripts/azure-provision.sh
```

Copy the printed values into `.env.local`, add the Supabase `DATABASE_URL`, then:

```bash
# 3. Create schema and indexes on Supabase
psql "$DATABASE_URL" -f db/schema.sql
psql "$DATABASE_URL" -f db/indexes.sql

# 4. Upload public/images to Blob Storage → writes public/image-map.json
npm run db:migrate-images

# 5. Seed the database. The seed reads image-map.json and rewrites every
#    local /images/... path to its Blob URL.
npm run db:seed

# 6. Build, push to GHCR, deploy
export GITHUB_USER=<your-github-username>
export GITHUB_TOKEN=<PAT with write:packages>
./scripts/azure-deploy.sh
```

Step 4 must run before step 5 — otherwise the database keeps local image paths.

## Custom domain

Container Apps issues free managed certificates for both apex and subdomains.

```bash
# Resolve the environment by region — its name is not fixed (see above)
ENV_ID=$(az containerapp env list \
  --query "[?location=='Central India'] | [0].id" -o tsv)

# apex (akashtalks.in) needs an A record + TXT asuid
az containerapp env show --ids "$ENV_ID" --query properties.staticIp -o tsv
az containerapp show -g akash-talks-rg -n akash-talks \
  --query properties.customDomainVerificationId -o tsv
```

DNS records:

| Domain | Type | Host | Value |
|---|---|---|---|
| `akashtalks.in` | A | `@` | environment static IP (currently `4.247.234.200`) |
| `akashtalks.in` | TXT | `asuid` | verification code |
| `www.akashtalks.in` | CNAME | `www` | the app's generated FQDN |
| `www.akashtalks.in` | TXT | `asuid.www` | verification code |

Then bind (apex validates over HTTP, subdomain over CNAME):

```bash
az containerapp hostname add    --hostname akashtalks.in     -g akash-talks-rg -n akash-talks
az containerapp hostname bind   --hostname akashtalks.in     -g akash-talks-rg -n akash-talks \
  --environment "$ENV_ID" --validation-method HTTP

az containerapp hostname add    --hostname www.akashtalks.in -g akash-talks-rg -n akash-talks
az containerapp hostname bind   --hostname www.akashtalks.in -g akash-talks-rg -n akash-talks \
  --environment "$ENV_ID" --validation-method CNAME
```

The CNAME must point **directly** at the app FQDN. Pointing it at Cloudflare or
another intermediate CNAME blocks certificate issuance and renewal. If the
domain has a CAA record, add `0 issue digicert.com`.

## Cutover for a live site

`akashtalks.in` is serving real traffic, so verify on the Azure URL before
touching DNS:

1. Deploy and test the generated `*.azurecontainerapps.io` URL end to end —
   pages, images, search, and both forms.
2. Confirm `/sitemap.xml` and `/robots.txt` render correctly.
3. Bind `www` first and verify TLS, then bind the apex.
4. Lower the DNS TTL to 300 s a day ahead so a rollback is fast.
5. Keep the previous host running until Azure has served traffic cleanly.

## Redeploying

```bash
./scripts/azure-deploy.sh
```

Because pages are prerendered at build time, deploying is also how new content
goes live if you would rather not wait for the 1-hour revalidation window.

## Updating content

Edit the database directly, or update `src/lib/data.ts` and re-run
`npm run db:seed` (upserts on `slug`, so it is safe to re-run). New images:
drop them in `public/images/`, run `npm run db:migrate-images`, then `npm run db:seed`.
