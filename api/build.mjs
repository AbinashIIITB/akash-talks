// Bundles each function entrypoint with esbuild.
//
// The handlers import the app's existing modules (../src/lib/google-sheets,
// ../db, ...) directly rather than keeping a second copy here. Bundling is what
// makes that safe: esbuild inlines those files into dist/, so the deployed
// Function carries no dependency on paths outside api/, while the source of
// truth stays in one place.
//
// The Supabase root CA is copied alongside the bundle because db/index.ts reads
// it from disk at connect time. PG_CA_CERT_PATH must point at it (see
// DEPLOYMENT-SWA.md) since process.cwd() inside a Function is not the app root.

import { build } from 'esbuild';
import { copyFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..');

await build({
  entryPoints: [
    join(here, 'src/functions/contact.ts'),
    join(here, 'src/functions/counselling.ts'),
    join(here, 'src/functions/search.ts'),
  ],
  outdir: join(here, 'dist/functions'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  sourcemap: true,
  // Provided by the Functions host at runtime; bundling it breaks registration.
  external: ['@azure/functions'],
  // db/index.ts guards a require('dotenv') behind NODE_ENV !== 'production'.
  // Azure sets NODE_ENV=production, so the branch is dead there, but esbuild
  // still resolves it at build time — define it away rather than ship dotenv.
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
});

mkdirSync(join(here, 'dist/certs'), { recursive: true });
copyFileSync(
  join(repoRoot, 'certs/supabase-prod-ca-2021.crt'),
  join(here, 'dist/certs/supabase-prod-ca-2021.crt'),
);

console.log('✓ bundled functions + pinned Supabase CA');
