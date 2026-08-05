import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

import { BlobServiceClient } from '@azure/storage-blob';
import { readdirSync, statSync, writeFileSync, existsSync, readFileSync } from 'fs';
import sharp from 'sharp';

const PUBLIC_DIR = path.join(process.cwd(), 'public');
const CONTAINER = process.env.AZURE_STORAGE_CONTAINER || 'images';

/**
 * The site is a static export, so `next/image` runs with `unoptimized: true`
 * and there is no server to resize or re-encode on demand — whatever is in Blob
 * Storage is exactly what a browser downloads. Several source files are over
 * 800 KB, so optimisation moves here: once, at upload, instead of per request.
 *
 * Widths are the largest each image is ever displayed at, doubled for 2x
 * screens. Images are never enlarged, so anything already smaller is left at
 * its natural size.
 */
const RESIZE_RULES: Array<{ prefix: string; maxWidth: number }> = [
  { prefix: 'colleges/', maxWidth: 1200 },
  { prefix: 'exams/', maxWidth: 480 },
  { prefix: 'testimonials/', maxWidth: 256 },
];
const DEFAULT_MAX_WIDTH = 1200;
const WEBP_QUALITY = 78;

// Formats sharp should not touch: vector and icon files are already small and
// re-encoding them to WebP would lose scalability or break favicon handling.
const PASSTHROUGH_EXT = new Set(['.svg', '.ico', '.gif']);

// DRY_RUN=1 reports what each image would become without contacting Azure or
// writing image-map.json — useful for tuning quality/width before committing to
// an upload that the seed then bakes into the database.
const DRY_RUN = !!process.env.DRY_RUN;

// Images are content-addressed by path and never mutated in place — a new image
// gets a new filename — so they can be cached forever by the browser and CDN.
const CACHE_CONTROL = 'public, max-age=31536000, immutable';

const map: Record<string, string> = {};

// Re-encoding to WebP collapses foo.png and foo.webp onto the same blob key.
// Several testimonials ship both, so without this the two uploads race and the
// last one silently wins. Track what has been written and keep the smaller
// result, which is always the better asset at equivalent dimensions.
const writtenBlobs = new Map<string, number>();

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    case '.svg':
      return 'image/svg+xml';
    case '.ico':
      return 'image/x-icon';
    case '.avif':
      return 'image/avif';
    default:
      return 'application/octet-stream';
  }
}

const kb = (n: number) => `${(n / 1024).toFixed(0)}KB`;

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const full = path.join(dir, f);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

async function run() {
  // Source images live outside public/ so the static export doesn't ship 44 MB
  // of originals that are only ever served from Blob Storage.
  const imagesDir = path.join(process.cwd(), 'assets-source-images');
  if (!existsSync(imagesDir)) {
    console.error(`❌ Images directory does not exist at: ${imagesDir}`);
    process.exit(1);
  }

  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  if (!connectionString && !DRY_RUN) {
    console.error(
      '❌ AZURE_STORAGE_CONNECTION_STRING is not set.\n' +
        '   Get it with:  az storage account show-connection-string ' +
        '--name <ACCOUNT> --resource-group <RG> --query connectionString -o tsv',
    );
    process.exit(1);
  }

  const container = DRY_RUN
    ? null
    : BlobServiceClient.fromConnectionString(connectionString!).getContainerClient(CONTAINER);

  // Anonymous blob-level read so Next/Image can fetch without a SAS token.
  if (container) await container.createIfNotExists({ access: 'blob' });

  // Derive the public base URL from the client so it always matches the account
  // actually being written to, rather than trusting a separately-configured var.
  const publicUrl = container
    ? container.url.replace(/\/$/, '')
    : (process.env.NEXT_PUBLIC_BLOB_PUBLIC_URL || 'https://DRY-RUN.invalid/images').replace(/\/$/, '');

  const files = walk(imagesDir);
  console.log(`Found ${files.length} images — uploading to Azure Blob container: ${CONTAINER}…`);

  let uploaded = 0;
  let failed = 0;
  let bytesIn = 0;
  let bytesOut = 0;

  for (const file of files) {
    // Skip system/hidden files like .DS_Store
    if (path.basename(file).startsWith('.')) continue;

    // sourceKey is relative to the images dir, e.g. colleges/iem.jpg
    const sourceKey = path.relative(imagesDir, file).replace(/\\/g, '/');
    // localKey must keep the ORIGINAL /images/... form, because that is what
    // src/lib/data.ts holds and what scripts/seed.ts looks up when rewriting
    // paths to blob URLs. It is derived from sourceKey rather than from the
    // filesystem layout, so moving the source directory cannot break it.
    const localKey = `/images/${sourceKey}`;

    const ext = path.extname(file).toLowerCase();
    const passthrough = PASSTHROUGH_EXT.has(ext);
    // Re-encoded files change extension; the map still keys off the original.
    const blobKey = passthrough ? sourceKey : sourceKey.replace(/\.[^.]+$/, '.webp');

    try {
      const original = readFileSync(file);
      bytesIn += original.length;

      let body: Buffer = original;
      let contentType = getMimeType(file);

      if (!passthrough) {
        const maxWidth =
          RESIZE_RULES.find((r) => sourceKey.startsWith(r.prefix))?.maxWidth ??
          DEFAULT_MAX_WIDTH;

        body = await sharp(original)
          .rotate() // honour EXIF orientation before it is stripped
          .resize({ width: maxWidth, withoutEnlargement: true })
          .webp({ quality: WEBP_QUALITY })
          .toBuffer();
        contentType = 'image/webp';
      }

      const fileUrl = `${publicUrl}/${blobKey}`;
      const previous = writtenBlobs.get(blobKey);

      // Always map the source path, even when another file already produced this
      // blob — data.ts may reference either extension and both must resolve.
      map[localKey] = fileUrl;

      if (previous !== undefined && previous <= body.length) {
        console.log(
          `↩️   ${localKey}  →  ${blobKey}  (kept smaller existing ${kb(previous)}, skipped ${kb(body.length)})`,
        );
        continue;
      }
      if (previous !== undefined) {
        console.log(`♻️   ${blobKey}  replacing ${kb(previous)} with smaller ${kb(body.length)}`);
        bytesOut -= previous;
      }

      bytesOut += body.length;
      writtenBlobs.set(blobKey, body.length);

      if (container) {
        await container.getBlockBlobClient(blobKey).uploadData(body, {
          blobHTTPHeaders: {
            blobContentType: contentType,
            blobCacheControl: CACHE_CONTROL,
          },
        });
      }

      uploaded++;

      const saved = original.length - body.length;
      const pct = original.length ? Math.round((saved / original.length) * 100) : 0;
      const delta = pct >= 0 ? `-${pct}%` : `+${-pct}%`;
      console.log(
        `✅  ${localKey}  →  ${blobKey}` +
          (passthrough ? '  (passthrough)' : `  ${kb(original.length)} → ${kb(body.length)} (${delta})`),
      );
    } catch (e) {
      failed++;
      console.warn(`⚠️   Skipped/Failed ${localKey}:`, (e as Error).message);
    }
  }

  if (DRY_RUN) {
    console.log('\n(dry run — nothing uploaded, image-map.json untouched)');
  } else {
    writeFileSync(path.join(PUBLIC_DIR, 'image-map.json'), JSON.stringify(map, null, 2));
  }

  const savedPct = bytesIn ? Math.round(((bytesIn - bytesOut) / bytesIn) * 100) : 0;
  console.log(
    `\n📦  ${kb(bytesIn)} of source images → ${kb(bytesOut)} uploaded (-${savedPct}%)`,
  );
  console.log(`\n🎉  image-map.json written (${uploaded} uploaded, ${failed} failed)`);
  console.log(`   Public base URL: ${publicUrl}`);
  console.log(`\n   Next: set NEXT_PUBLIC_BLOB_PUBLIC_URL=${publicUrl} in .env.local, then run "npm run db:seed".`);

  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error('Fatal migration error:', err);
  process.exit(1);
});
