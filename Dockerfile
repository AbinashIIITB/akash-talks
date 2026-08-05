# syntax=docker/dockerfile:1

# ─────────────────────────────────────────────────────────────
# deps — install production dependencies only
# ─────────────────────────────────────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ─────────────────────────────────────────────────────────────
# builder — compile the Next.js standalone bundle
# ─────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* values are inlined into the client bundle at build time, so the
# blob URL has to be present here rather than only at runtime.
ARG NEXT_PUBLIC_BLOB_PUBLIC_URL
ARG NEXT_PUBLIC_GA_ID
ENV NEXT_PUBLIC_BLOB_PUBLIC_URL=$NEXT_PUBLIC_BLOB_PUBLIC_URL
ENV NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID

# Pages are prerendered at build time (ISR), which means the build needs to read
# from the database. Pass DATABASE_URL as a build secret so the credentials never
# land in an image layer.
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_BUILD_CPUS=2

# Retried once: emulated amd64 builds occasionally hit transient DNS failures
# (EAI_AGAIN) when many workers resolve the database host simultaneously.
RUN --mount=type=secret,id=database_url \
    DATABASE_URL="$(cat /run/secrets/database_url)" npm run build \
    || DATABASE_URL="$(cat /run/secrets/database_url)" npm run build

# ─────────────────────────────────────────────────────────────
# runner — minimal runtime image
# ─────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Supabase's private root CA — required to verify the database TLS connection at
# runtime. Without it the app fails with SELF_SIGNED_CERT_IN_CHAIN.
COPY --from=builder /app/certs ./certs

# The standalone output already contains a pruned node_modules and server.js.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
