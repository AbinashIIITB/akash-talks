import { readdirSync, statSync } from "node:fs";
import { resolve, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const publicDir = resolve(root, "public");

function getImagesToConvert(dir) {
  let list = [];
  const entries = readdirSync(dir);
  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      list = list.concat(getImagesToConvert(fullPath));
    } else {
      const ext = extname(entry).toLowerCase();
      // Convert all JPG/JPEG and college campus PNGs
      if (ext === ".jpg" || ext === ".jpeg") {
        list.push(fullPath);
      } else if (ext === ".png" && fullPath.includes("images\\colleges") || fullPath.includes("images/colleges")) {
        list.push(fullPath);
      }
    }
  }
  return list;
}

async function convertAll() {
  const images = getImagesToConvert(publicDir);
  console.log(`Found ${images.length} images to convert to WebP...`);

  let totalOriginal = 0;
  let totalWebp = 0;
  let count = 0;

  for (const imgPath of images) {
    const ext = extname(imgPath);
    const webpPath = imgPath.slice(0, -ext.length) + ".webp";
    const originalSize = statSync(imgPath).size;
    totalOriginal += originalSize;

    try {
      const info = await sharp(imgPath)
        .webp({ quality: 82, effort: 4 })
        .toFile(webpPath);

      totalWebp += info.size;
      count++;
      const origKb = Math.round(originalSize / 1024);
      const webpKb = Math.round(info.size / 1024);
      const savings = Math.round((1 - info.size / originalSize) * 100);
      console.log(`[${count}/${images.length}] ${origKb}KB -> ${webpKb}KB (-${savings}%) : ${imgPath.replace(publicDir, "")}`);
    } catch (err) {
      console.error(`Failed to convert ${imgPath}:`, err.message);
    }
  }

  const origMb = (totalOriginal / 1024 / 1024).toFixed(2);
  const webpMb = (totalWebp / 1024 / 1024).toFixed(2);
  const totalSavings = Math.round((1 - totalWebp / totalOriginal) * 100);

  console.log("\n==========================================");
  console.log("       WEBP CONVERSION COMPLETED           ");
  console.log("==========================================");
  console.log(`Converted:     ${count} images`);
  console.log(`Original Size: ${origMb} MB`);
  console.log(`WebP Size:     ${webpMb} MB`);
  console.log(`Bandwidth Saved: -${totalSavings}% (${(origMb - webpMb).toFixed(2)} MB saved!)`);
  console.log("==========================================\n");
}

convertAll();
