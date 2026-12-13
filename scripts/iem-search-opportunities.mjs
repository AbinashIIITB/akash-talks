import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const INVENTORY = new URL("../docs/PAGE-INVENTORY.csv", import.meta.url);

export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += char;
  }
  if (field || row.length) { row.push(field.replace(/\r$/, "")); rows.push(row); }
  if (!rows.length) return [];
  const headers = rows.shift().map((v) => v.replace(/^\uFEFF/, "").trim());
  return rows.filter((r) => r.some((v) => v.trim())).map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ""])));
}

const number = (v) => {
  const value = String(v ?? "").replaceAll(",", "").trim();
  return Number(value.endsWith("%") ? value.slice(0, -1) / 100 : value);
};
const norm = (q) => q.toLocaleLowerCase("en").replace(/[’']/g, "'").replace(/\s+/g, " ").trim();
const patterns = [
  { intent: "rankings", re: /\b(rank|ranking|nirf|naac|best college|top college)\b|র‍্যাঙ্ক|র্যাঙ্ক|র‍্যাঙ্কিং|র‍্যাংক/i, path: "/iem" },
  { intent: "fees", re: /\b(fee|fees|cost|tuition|hostel fee|scholarship)\b|ফি|খরচ|বেতন/i, path: "/iem/salt-lake/fees" },
  { intent: "direct admission", re: /\b(direct\s*admission|management quota|without entrance)\b|সরাসরি ভর্তি/i, path: "/guides/iem-exam-counselling" },
  { intent: "IEMJEE", re: /\biem\s*jee\b|\biemjee\b|আইইএমজেইই/i, path: "/iem/exams/iemjee" },
  { intent: "admission", re: /\b(admission|admissions|apply|eligibility|cutoff|entrance|college in kolkata)\b|ভর্তি|কলকাতা/i, path: "/iem" },
  { intent: "IEM Kolkata", re: /\biem\b|\binstitute of engineering and management\b|আইইএম/i, path: "/iem" },
];

function sitePages(inventory) {
  return new Set(parseCsv(inventory).filter((r) => r.published !== "false").map((r) => r.path));
}

export function analyzeSearchOpportunities(currentCsv, { previousCsv = null, inventoryCsv = readFileSync(INVENTORY, "utf8"), minImpressions = 20 } = {}) {
  const pages = sitePages(inventoryCsv);
  const current = parseCsv(currentCsv), previous = previousCsv ? parseCsv(previousCsv) : [];
  const prevByQuery = new Map(previous.map((r) => [norm(r.Query ?? r.Queries ?? r["Top queries"] ?? r.query ?? ""), r]));
  return current.map((r) => {
    const query = r.Query ?? r.Queries ?? r["Top queries"] ?? r.query ?? "";
    const impressions = number(r.Impressions), clicks = number(r.Clicks), ctr = number(r.CTR), position = number(r.Position);
    const normalized = norm(query);
    const hit = patterns.find((p) => p.re.test(normalized));
    if (/\b(?:public school|earphones?|in ear monitors?)\b/i.test(normalized) || !hit || impressions < minImpressions || !/\biem\b|\biemjee\b|\biem\s*jee\b|\biemcet\b|\binstitute of engineering (?:and|&) management\b|আইইএম|ইউইএম/i.test(normalized)) return null;
    const path = pages.has(hit.path) ? hit.path : "/iem";
    const prior = prevByQuery.get(normalized);
    const previousCtr = prior ? number(prior.CTR) : null;
    const ctrFraction = ctr;
    const lowCtr = ctrFraction < Math.max(0.02, 0.12 - (position - 3) * (0.10 / 12));
    const opportunity = position >= 3 && position <= 15 && lowCtr;
    const bengali = /[\u0980-\u09ff]/u.test(query);
    const action = !pages.has(hit.path) || bengali || hit.intent === "rankings" ? "review new intent" : "refresh existing page";
    return { query, clicks, impressions, ctr: ctrFraction, position, intent: hit.intent, recommendedPage: path,
      action, priority: opportunity ? "high" : position >= 3 && position <= 15 ? "review" : "monitor",
      previous: prior ? { clicks: number(prior.Clicks), impressions: number(prior.Impressions), ctr: previousCtr, position: number(prior.Position) } : null };
  }).filter(Boolean).sort((a, b) => ({ high: 0, review: 1, monitor: 2 }[a.priority] - { high: 0, review: 1, monitor: 2 }[b.priority] || b.impressions - a.impressions));
}

function main() {
  const args = process.argv.slice(2);
  if (!args[0] || args.includes("--help")) {
    console.log("Usage: node scripts/iem-search-opportunities.mjs <Queries.csv> [--previous previous-Queries.csv] [--min-impressions 20]\nReads local Google Search Console query exports and prints a JSON opportunity report. No network access or writes.");
    return;
  }
  const previousIndex = args.indexOf("--previous"), minimumIndex = args.indexOf("--min-impressions");
  const previousCsv = previousIndex >= 0 ? readFileSync(args[previousIndex + 1], "utf8") : null;
  const minImpressions = minimumIndex >= 0 ? Number(args[minimumIndex + 1]) : 20;
  const report = analyzeSearchOpportunities(readFileSync(args[0], "utf8"), { previousCsv, minImpressions });
  console.log(JSON.stringify({ generatedAt: new Date().toISOString(), totalOpportunities: report.length, opportunities: report }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
