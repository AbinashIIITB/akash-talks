import { Pool, QueryResultRow } from 'pg';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

// Load .env.local for local dev and for the standalone scripts (seed, migrate).
// In production the container gets real env vars, and `dotenv` is a devDependency
// that won't exist after `npm ci --omit=dev`, so it must not be imported there.
if (process.env.NODE_ENV !== 'production') {
  const dotenv = require('dotenv');
  const path = require('path');
  dotenv.config({ path: path.join(process.cwd(), '.env.local') });
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set — the app cannot start without a database.');
}

/**
 * Local Docker Postgres has no TLS, hence the sslmode=disable escape hatch.
 * Everything else is verified — we never disable certificate checking.
 */
const useSsl = !/sslmode=disable/.test(connectionString);

/**
 * Supabase signs its certificates with a private root ("Supabase Root 2021 CA")
 * that is not in Node's trust store, so connecting would otherwise fail with
 * SELF_SIGNED_CERT_IN_CHAIN. Pinning their published root keeps full
 * verification on instead of the usual `rejectUnauthorized: false` workaround,
 * which would silently accept any certificate.
 * Cert: certs/supabase-prod-ca-2021.crt (valid to 2031).
 */
// Resolution order matters. Inside an Azure Functions worker, process.cwd() is
// not the app root, so a cwd-relative path is unreliable — PG_CA_CERT carries
// the PEM inline instead. The certificate is Supabase's published public root,
// so holding it in an app setting leaks nothing.
const CA_PATH = process.env.PG_CA_CERT_PATH || join(process.cwd(), 'certs', 'supabase-prod-ca-2021.crt');
const ca = !useSsl
  ? undefined
  : process.env.PG_CA_CERT?.trim()
    ? process.env.PG_CA_CERT.replace(/\\n/g, '\n')
    : existsSync(CA_PATH)
      ? readFileSync(CA_PATH, 'utf8')
      : undefined;

// `pg` parses sslmode out of the connection string and lets it override the ssl
// option object, which would discard the pinned CA above. Strip it so the
// explicit config below is authoritative.
const cleanConnectionString = connectionString.replace(/[?&]sslmode=[^&]*/g, (m) =>
  m.startsWith('?') ? '?' : '',
).replace(/\?$/, '');

const pool = new Pool({
  connectionString: cleanConnectionString,
  ssl: useSsl ? { rejectUnauthorized: true, ...(ca ? { ca } : {}) } : false,
  // Supabase's free-tier session pooler allows only 15 clients total. `next build`
  // prerenders with ~9 parallel workers, each constructing its own pool, so the
  // per-pool cap must stay small enough that workers × max stays under 15.
  // Build sets PG_POOL_MAX=1; at runtime a single container can afford more.
  max: Number(process.env.PG_POOL_MAX ?? 3),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// A pool error (e.g. Azure dropping an idle socket) must not take down the
// process — pg surfaces these on the pool, and an unhandled one is fatal.
pool.on('error', (err) => {
  console.error('Unexpected Postgres pool error:', err.message);
});

// Named export for raw query calls
export const query = <T extends QueryResultRow = any>(text: string, params?: any[]) => {
  return pool.query<T>(text, params);
};

export { pool };
