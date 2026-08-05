#!/usr/bin/env bash
#
# Provisions the Azure resources for akashtalks.in on an Azure for Students
# subscription. Idempotent — safe to re-run.
#
# Deliberately avoids Azure Container Registry: ACR has no free tier (Basic is
# ~$5/month, ~$60/year of a $100 credit). Images go to GitHub Container Registry,
# which is free, and Container Apps pulls from there.
#
# The database is NOT provisioned here — it lives on Supabase's free tier, which
# has no 12-month expiry (Azure's managed Postgres free grant does). Set
# PROVISION_POSTGRES=1 to also create an Azure Database for PostgreSQL server.
#
# Usage:  ./scripts/azure-provision.sh
#
set -euo pipefail

# ─── Configuration ───────────────────────────────────────────
RG="${RG:-akash-talks-rg}"
LOCATION="${LOCATION:-centralindia}"
# `az containerapp env list` reports the display form ("Central India"), while
# most other commands take the slug ("centralindia") — match against both.
LOCATION_DISPLAY="${LOCATION_DISPLAY:-Central India}"

STORAGE_ACCOUNT="${STORAGE_ACCOUNT:-akashtalksimages}"   # 3-24 chars, lowercase alphanumeric, globally unique
STORAGE_CONTAINER="${STORAGE_CONTAINER:-images}"

PG_SERVER="${PG_SERVER:-akash-talks-db}"                  # globally unique
PG_ADMIN_USER="${PG_ADMIN_USER:-akash_user}"
PG_DB="${PG_DB:-akash_talks_db}"

ENVIRONMENT="${ENVIRONMENT:-akash-talks-env}"
APP_NAME="${APP_NAME:-akash-talks}"

# ─── Preflight ───────────────────────────────────────────────
command -v az >/dev/null || { echo "❌ Azure CLI not found. Install: https://aka.ms/InstallAzureCLI"; exit 1; }

if [[ -z "${PG_ADMIN_PASSWORD:-}" ]]; then
  echo "❌ PG_ADMIN_PASSWORD is not set."
  echo "   Run:  export PG_ADMIN_PASSWORD='<a-strong-password>'"
  exit 1
fi

echo "▶ Using subscription: $(az account show --query name -o tsv)"

az extension add --name containerapp --upgrade --only-show-errors
az provider register --namespace Microsoft.App --wait
az provider register --namespace Microsoft.OperationalInsights --wait

# ─── Resource group ──────────────────────────────────────────
echo "▶ Resource group: $RG"
az group create --name "$RG" --location "$LOCATION" --only-show-errors -o none

# ─── Blob storage for images ─────────────────────────────────
echo "▶ Storage account: $STORAGE_ACCOUNT"
az storage account create \
  --name "$STORAGE_ACCOUNT" \
  --resource-group "$RG" \
  --location "$LOCATION" \
  --sku Standard_LRS \
  --kind StorageV2 \
  --access-tier Hot \
  --allow-blob-public-access true \
  --min-tls-version TLS1_2 \
  --only-show-errors -o none

STORAGE_CONN=$(az storage account show-connection-string \
  --name "$STORAGE_ACCOUNT" --resource-group "$RG" --query connectionString -o tsv)

# 'blob' access = anonymous read of blobs, but no container listing.
az storage container create \
  --name "$STORAGE_CONTAINER" \
  --connection-string "$STORAGE_CONN" \
  --public-access blob \
  --only-show-errors -o none

BLOB_PUBLIC_URL="https://${STORAGE_ACCOUNT}.blob.core.windows.net/${STORAGE_CONTAINER}"

# ─── PostgreSQL Flexible Server (opt-in) ─────────────────────
# Skipped by default: the database lives on Supabase's free tier, which does not
# expire after 12 months the way Azure's managed Postgres free grant does.
if [[ "${PROVISION_POSTGRES:-0}" != "1" ]]; then
  echo "▶ Skipping Azure Postgres (using Supabase — set PROVISION_POSTGRES=1 to override)"
elif az postgres flexible-server show -g "$RG" -n "$PG_SERVER" >/dev/null 2>&1; then
  echo "▶ PostgreSQL Flexible Server: $PG_SERVER already exists — skipping"
else
  # B1ms + 32GB is the shape covered by the 12-month free grant.
  echo "▶ PostgreSQL Flexible Server: $PG_SERVER  (this takes several minutes)"
  az postgres flexible-server create \
    --resource-group "$RG" \
    --name "$PG_SERVER" \
    --location "$LOCATION" \
    --admin-user "$PG_ADMIN_USER" \
    --admin-password "$PG_ADMIN_PASSWORD" \
    --tier Burstable \
    --sku-name Standard_B1ms \
    --storage-size 32 \
    --version 16 \
    --public-access 0.0.0.0 \
    --yes --only-show-errors -o none

  # Created separately: as of Azure CLI 2.88, `--database-name` on server create
  # is rejected unless `--node-count` is also given (elastic clusters only).
  az postgres flexible-server db create \
    --resource-group "$RG" --server-name "$PG_SERVER" \
    --database-name "$PG_DB" \
    --only-show-errors -o none 2>/dev/null || true

  # Allow other Azure services (the Container App) to reach the server.
  az postgres flexible-server firewall-rule create \
    --resource-group "$RG" --name "$PG_SERVER" \
    --rule-name AllowAzureServices \
    --start-ip-address 0.0.0.0 --end-ip-address 0.0.0.0 \
    --only-show-errors -o none 2>/dev/null || true
fi

# ─── Container Apps environment ──────────────────────────────
# Azure caps this subscription at one Container Apps environment per region, and
# environments isolate the apps inside them, so reuse an existing one in the
# target region rather than failing.
EXISTING_ENV_ID=$(az containerapp env list \
  --query "[?location=='$LOCATION_DISPLAY' || location=='$LOCATION'] | [0].id" -o tsv 2>/dev/null || true)

if [[ -n "$EXISTING_ENV_ID" && "$EXISTING_ENV_ID" != "None" ]]; then
  ENV_ID="$EXISTING_ENV_ID"
  echo "▶ Reusing existing Container Apps environment: $(basename "$ENV_ID")"
else
  echo "▶ Container Apps environment: $ENVIRONMENT"
  az containerapp env create \
    --name "$ENVIRONMENT" \
    --resource-group "$RG" \
    --location "$LOCATION" \
    --only-show-errors -o none
  ENV_ID=$(az containerapp env show -g "$RG" -n "$ENVIRONMENT" --query id -o tsv)
fi

# ─── Output ──────────────────────────────────────────────────
cat <<EOF

✅ Provisioning complete.

Add these to .env.local (do not commit):

AZURE_STORAGE_CONNECTION_STRING=${STORAGE_CONN}
AZURE_STORAGE_CONTAINER=${STORAGE_CONTAINER}
NEXT_PUBLIC_BLOB_PUBLIC_URL=${BLOB_PUBLIC_URL}

DATABASE_URL comes from Supabase → Project Settings → Database → Connection string.
Use the **Session pooler** URI, not the direct one: Supabase's free tier has no
IPv4 for direct connections, so Container Apps cannot reach it. Append
?sslmode=require.

Next steps:
  1. psql "\$DATABASE_URL" -f db/schema.sql
     psql "\$DATABASE_URL" -f db/indexes.sql
  2. npm run db:migrate-images     # uploads public/images to Blob
  3. npm run db:seed               # seeds the DB with Blob image URLs
  4. ./scripts/azure-deploy.sh     # builds, pushes to GHCR, deploys

EOF
