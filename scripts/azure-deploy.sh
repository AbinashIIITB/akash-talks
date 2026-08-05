#!/usr/bin/env bash
#
# Builds the container image, pushes it to GitHub Container Registry, and
# deploys it to Azure Container Apps with scale-to-zero.
#
# Requires in the environment (or .env.local):
#   DATABASE_URL, NEXT_PUBLIC_BLOB_PUBLIC_URL, GITHUB_USER, GITHUB_TOKEN
# GITHUB_TOKEN needs the write:packages scope.
#
set -euo pipefail

RG="${RG:-akash-talks-rg}"
LOCATION_DISPLAY="${LOCATION_DISPLAY:-Central India}"
APP_NAME="${APP_NAME:-akash-talks}"

# The environment may live in a different resource group — Azure allows only one
# per region per subscription, so resolve it by ID rather than assuming a name.
ENV_ID="${ENV_ID:-$(az containerapp env list \
  --query "[?location=='$LOCATION_DISPLAY'] | [0].id" -o tsv 2>/dev/null)}"

# Flip to 1 for an always-on app (no cold starts, ~$14/month). At 0 the app costs
# effectively nothing but the first request after idle waits for a cold start.
MIN_REPLICAS="${MIN_REPLICAS:-0}"
MAX_REPLICAS="${MAX_REPLICAS:-3}"

# Load local env if present
if [[ -f .env.local ]]; then
  set -a; source .env.local; set +a
fi

for var in DATABASE_URL NEXT_PUBLIC_BLOB_PUBLIC_URL GITHUB_USER GITHUB_TOKEN; do
  if [[ -z "${!var:-}" ]]; then echo "❌ $var is not set"; exit 1; fi
done

if [[ -z "${ENV_ID:-}" || "$ENV_ID" == "None" ]]; then
  echo "❌ No Container Apps environment found in $LOCATION_DISPLAY. Run ./scripts/azure-provision.sh first."
  exit 1
fi

# GHCR requires a lowercase owner. `${VAR,,}` is bash 4+, and macOS ships bash 3.2,
# so lowercase with tr instead.
GITHUB_USER_LC=$(printf '%s' "$GITHUB_USER" | tr '[:upper:]' '[:lower:]')
IMAGE="ghcr.io/${GITHUB_USER_LC}/${APP_NAME}:$(git rev-parse --short HEAD)"

# ─── Build ───────────────────────────────────────────────────
# DATABASE_URL goes in as a build secret because ISR prerenders pages at build
# time, which needs database access. As a secret it never lands in an image layer.
echo "▶ Building $IMAGE"
printf '%s' "$DATABASE_URL" | docker build \
  --platform linux/amd64 \
  --secret id=database_url,src=/dev/stdin \
  --build-arg "NEXT_PUBLIC_BLOB_PUBLIC_URL=$NEXT_PUBLIC_BLOB_PUBLIC_URL" \
  --build-arg "NEXT_PUBLIC_GA_ID=${NEXT_PUBLIC_GA_ID:-}" \
  -t "$IMAGE" .

echo "▶ Pushing to GHCR"
printf '%s' "$GITHUB_TOKEN" | docker login ghcr.io -u "$GITHUB_USER" --password-stdin
docker push "$IMAGE"

# ─── Deploy ──────────────────────────────────────────────────
echo "▶ Deploying to Container Apps (minReplicas=$MIN_REPLICAS)"

if az containerapp show -g "$RG" -n "$APP_NAME" >/dev/null 2>&1; then
  az containerapp registry set \
    -g "$RG" -n "$APP_NAME" \
    --server ghcr.io --username "$GITHUB_USER" --password "$GITHUB_TOKEN" \
    --only-show-errors -o none

  az containerapp update \
    -g "$RG" -n "$APP_NAME" \
    --image "$IMAGE" \
    --min-replicas "$MIN_REPLICAS" --max-replicas "$MAX_REPLICAS" \
    --only-show-errors -o none
else
  az containerapp create \
    -g "$RG" -n "$APP_NAME" \
    --environment "$ENV_ID" \
    --image "$IMAGE" \
    --registry-server ghcr.io \
    --registry-username "$GITHUB_USER" \
    --registry-password "$GITHUB_TOKEN" \
    --target-port 3000 \
    --ingress external \
    --cpu 0.25 --memory 0.5Gi \
    --min-replicas "$MIN_REPLICAS" --max-replicas "$MAX_REPLICAS" \
    --secrets "database-url=$DATABASE_URL" \
    --env-vars "DATABASE_URL=secretref:database-url" "NODE_ENV=production" \
    --only-show-errors -o none
fi

FQDN=$(az containerapp show -g "$RG" -n "$APP_NAME" --query properties.configuration.ingress.fqdn -o tsv)
echo "✅ Deployed: https://${FQDN}"
