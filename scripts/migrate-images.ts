import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

import { BlobServiceClient } from '@azure/storage-blob';
import { readdirSync, statSync, writeFileSync, existsSync, readFileSync } from 'fs';

const PUBLIC_DIR = path.join(process.cwd(), 'public');
const CONTAINER = process.env.AZURE_STORAGE_CONTAINER || 'images';

// Images are content-addressed by path and never mutated in place — a new image
// gets a new filename — so they can be cached forever by the browser and CDN.
const CACHE_CONTROL = 'public, max-age=31536000, immutable';

const map: Record<string, string> = {};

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
  if (!connectionString) {
    console.error(
      '❌ AZURE_STORAGE_CONNECTION_STRING is not set.\n' +
        '   Get it with:  az storage account show-connection-string ' +
        '--name <ACCOUNT> --resource-group <RG> --query connectionString -o tsv',
    );
    process.exit(1);
  }

  const blobService = BlobServiceClient.fromConnectionString(connectionString);
  const container = blobService.getContainerClient(CONTAINER);

  // Anonymous blob-level read so Next/Image can fetch without a SAS token.
  await container.createIfNotExists({ access: 'blob' });

  // Derive the public base URL from the client so it always matches the account
  // actually being written to, rather than trusting a separately-configured var.
  const publicUrl = `${container.url.replace(/\/$/, '')}`;

  const files = walk(imagesDir);
  console.log(`Found ${files.length} images — uploading to Azure Blob container: ${CONTAINER}…`);

  let uploaded = 0;
  let failed = 0;

  for (const file of files) {
    // Skip system/hidden files like .DS_Store
    if (path.basename(file).startsWith('.')) continue;

    // localKey matches the paths stored in the DB and in image-map.json.
    const localKey = '/' + path.relative(PUBLIC_DIR, file).replace(/\\/g, '/'); // e.g. /images/colleges/iem.jpg
    // blobKey is relative to the images dir, not public/, so the public URL reads
    // .../images/colleges/iem.jpg rather than .../images/images/colleges/iem.jpg.
    const blobKey = path.relative(imagesDir, file).replace(/\\/g, '/'); // e.g. colleges/iem.jpg

    try {
      const fileBuffer = readFileSync(file);
      const blockBlob = container.getBlockBlobClient(blobKey);

      await blockBlob.uploadData(fileBuffer, {
        blobHTTPHeaders: {
          blobContentType: getMimeType(file),
          blobCacheControl: CACHE_CONTROL,
        },
      });

      const fileUrl = `${publicUrl}/${blobKey}`;
      map[localKey] = fileUrl;
      uploaded++;
      console.log(`✅  ${localKey}  →  ${fileUrl}`);
    } catch (e) {
      failed++;
      console.warn(`⚠️   Skipped/Failed ${localKey}:`, (e as Error).message);
    }
  }

  writeFileSync(path.join(PUBLIC_DIR, 'image-map.json'), JSON.stringify(map, null, 2));

  console.log(`\n🎉  image-map.json written (${uploaded} uploaded, ${failed} failed)`);
  console.log(`   Public base URL: ${publicUrl}`);
  console.log(`\n   Next: set NEXT_PUBLIC_BLOB_PUBLIC_URL=${publicUrl} in .env.local, then run "npm run db:seed".`);

  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error('Fatal migration error:', err);
  process.exit(1);
});
