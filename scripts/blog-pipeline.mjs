import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, unlinkSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import { generateDailyArticle } from "./generate-blog.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const admissionsFile = resolve(root, "src/content/admissions.json");
const queueDir = resolve(root, "content/blog-queue");
const printsDir = resolve(root, "output/prints");

if (!existsSync(queueDir)) mkdirSync(queueDir, { recursive: true });
if (!existsSync(printsDir)) mkdirSync(printsDir, { recursive: true });

function getCatalog() {
  return JSON.parse(readFileSync(admissionsFile, "utf-8"));
}

function saveCatalog(data) {
  writeFileSync(admissionsFile, JSON.stringify(data, null, 2) + "\n", "utf-8");
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

// 1. STATUS COMMAND
function showStatus() {
  const catalog = getCatalog();
  const blogs = catalog.articles.filter((a) => a.path.startsWith("/blog/"));
  const queuedFiles = readdirSync(queueDir).filter((f) => f.endsWith(".json"));

  console.log("\n==========================================");
  console.log("   AKASH TALKS DAILY BLOG PIPELINE STATUS  ");
  console.log("==========================================");
  console.log(`Live Blog Articles:   ${blogs.length}`);
  console.log(`Queued Drafts Ready:  ${queuedFiles.length}`);
  console.log(`Today's Date:         ${getToday()}\n`);

  console.log("Published Articles:");
  blogs.forEach((b, idx) => {
    const wordCount = JSON.stringify(b.sections).split(/\s+/).length;
    console.log(` ${String(idx + 1).padStart(2)}. [${b.updated}] ${b.title} (~${wordCount} words) -> ${b.path}`);
  });

  if (queuedFiles.length > 0) {
    console.log("\nQueued In Queue Directory (content/blog-queue/):");
    queuedFiles.forEach((file) => console.log(` - ${file}`));
  } else {
    console.log("\nQueue is empty. Running 'npm run blog:publish' will automatically generate a brand new article!");
  }
  console.log("==========================================\n");
}

// 2. FULLY AUTOMATED PUBLISH COMMAND
async function publishNext(customFile = null) {
  const queuedFiles = readdirSync(queueDir).filter((f) => f.endsWith(".json")).sort();
  let post;
  let fileToRemove = null;

  if (customFile) {
    const targetFile = resolve(root, customFile);
    console.log(`Loading custom draft: ${targetFile}`);
    post = JSON.parse(readFileSync(targetFile, "utf-8"));
  } else if (queuedFiles.length > 0) {
    fileToRemove = resolve(queueDir, queuedFiles[0]);
    console.log(`Loading draft from queue: ${queuedFiles[0]}`);
    post = JSON.parse(readFileSync(fileToRemove, "utf-8"));
  } else {
    console.log("Queue is empty. Activating automatic article generation engine...");
    post = await generateDailyArticle();
  }

  // Ensure slug & path
  const slug = post.slug || post.path?.replace("/blog/", "") || post.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  const path = `/blog/${slug}`;
  const today = getToday();

  const catalog = getCatalog();
  const existingIdx = catalog.articles.findIndex((a) => a.path === path);

  const articleRecord = {
    path,
    title: post.title,
    description: post.description || post.summary || post.title,
    category: "Blog",
    published: post.published || today,
    updated: today,
    author: post.author || "Akash Talks Editorial Team",
    summary: post.summary || post.description || post.title,
    sections: post.sections || [],
    sources: post.sources || ["btech"],
    faqs: post.faqs || [],
    related: post.related || [
      "/blog/read-a-fee-letter",
      "/blog/choosing-cse-or-specialisation",
      "/blog/placement-claims",
      "/iem",
      "/uem"
    ]
  };

  if (existingIdx >= 0) {
    catalog.articles[existingIdx] = articleRecord;
    console.log(`Updated existing article at ${path}`);
  } else {
    catalog.articles.push(articleRecord);
    console.log(`Published new article: "${articleRecord.title}" at ${path}`);
  }

  saveCatalog(catalog);

  // If published from queue, clean up the file
  if (fileToRemove && existsSync(fileToRemove)) {
    unlinkSync(fileToRemove);
    console.log(`Consumed draft from queue: ${fileToRemove}`);
  }

  // Sync content
  console.log("\nSyncing sitemaps, search index and AI manifests...");
  execSync("npm run content:sync", { cwd: root, stdio: "inherit" });

  // Run test
  console.log("\nValidating content integrity via tests...");
  execSync("npm test", { cwd: root, stdio: "inherit" });

  console.log(`\n🎉 Successfully published: "${articleRecord.title}" at ${path}`);
}

// 3. GENERATE ONLY COMMAND
async function generateOnly() {
  console.log("Generating fresh article...");
  const post = await generateDailyArticle();
  const slug = post.slug || post.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
  const dest = resolve(queueDir, `${slug}.json`);
  writeFileSync(dest, JSON.stringify(post, null, 2) + "\n", "utf-8");
  console.log(`Generated and queued: ${dest}`);
}

// 4. PRINT / EXPORT COMMAND
function printBlogs() {
  const catalog = getCatalog();
  const blogs = catalog.articles.filter((a) => a.path.startsWith("/blog/"));

  console.log(`\nGenerating printable standalone formats for ${blogs.length} articles...`);

  blogs.forEach((b) => {
    const fileName = `${b.path.replace("/blog/", "")}.html`;
    const dest = resolve(printsDir, fileName);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${b.title} | Akash Talks</title>
  <style>
    @media print {
      body { font-size: 11pt; color: #111; }
      .no-print { display: none; }
      @page { margin: 1.8cm; }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      max-width: 800px;
      margin: 40px auto;
      padding: 0 20px;
      color: #222;
    }
    h1 { font-size: 26pt; line-height: 1.2; margin-bottom: 8px; color: #0f172a; }
    .deck { font-size: 13pt; color: #475569; margin-bottom: 16px; font-weight: 500; }
    .meta { font-size: 9.5pt; color: #64748b; border-bottom: 2px solid #e2e8f0; padding-bottom: 14px; margin-bottom: 28px; }
    h2 { font-size: 15pt; color: #1e293b; margin-top: 28px; margin-bottom: 10px; border-bottom: 1px solid #f1f5f9; padding-bottom: 4px; }
    p { margin-bottom: 14px; }
    ul { padding-left: 24px; margin-bottom: 16px; }
    li { margin-bottom: 6px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #cbd5e1; font-size: 9pt; color: #64748b; }
    .btn-print { background: #0284c7; color: white; border: none; padding: 10px 18px; border-radius: 6px; cursor: pointer; font-size: 10.5pt; font-weight: 600; margin-bottom: 24px; }
  </style>
</head>
<body>
  <div class="no-print">
    <button class="btn-print" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>
  <h1>${b.title}</h1>
  <p class="deck">${b.summary}</p>
  <div class="meta">
    Author: ${b.author} | Reviewed: ${b.updated} | Published on Akash Talks (${b.path})
  </div>
  ${b.sections.map((s) => `
    <h2>${s.heading}</h2>
    ${s.paragraphs.map((p) => `<p>${p}</p>`).join("")}
    ${s.bullets ? `<ul>${s.bullets.map((item) => `<li>${item}</li>`).join("")}</ul>` : ""}
  `).join("")}
  <div class="footer">
    <p>Published by Akash Talks (https://www.akashtalks.in${b.path}). All rights reserved.</p>
  </div>
</body>
</html>`;

    writeFileSync(dest, html, "utf-8");
  });

  console.log(`Printable documents created in: output/prints/`);
  console.log(`Total: ${blogs.length} printable HTML files with print CSS and 1-click PDF triggers ready.`);
}

// CLI Arg Dispatcher
const arg = process.argv[2];
const param = process.argv[3];

if (arg === "--publish") {
  publishNext(param);
} else if (arg === "--generate") {
  generateOnly();
} else if (arg === "--print" || arg === "--export") {
  printBlogs();
} else {
  showStatus();
}
