import { readFileSync, writeFileSync } from "node:fs";
const { articles, sources } = JSON.parse(readFileSync(new URL("../src/content/admissions.json", import.meta.url)));
writeFileSync(new URL("../src/content/search-index.json", import.meta.url), `${JSON.stringify(articles.map(({ path, title, description, category }) => ({ path, title, description, category })), null, 2)}\n`);
const lines = ["# Akash Talks", "", "> Independent college admission information and counselling. Not an official IEM or UEM examination authority.", "", "Facts retain their campus, programme and cycle scope. 2026 references are historical; 2027 notices require confirmation. This optional directory is not a Google ranking mechanism.", "", "## Editorial and sources", "- [Editorial policy](https://www.akashtalks.in/editorial-policy)", "- [Official sources](https://www.akashtalks.in/sources)", "", "## Full text", "- [Full guide text](https://www.akashtalks.in/llms-full.txt): Sourced text, tables and review dates for every published guide.", "", "## Published guides", ...articles.map((a) => `- [${a.title}](https://www.akashtalks.in${a.path}): ${a.description}`)];
writeFileSync(new URL("../public/llms.txt", import.meta.url), `${lines.join("\n")}\n`);
const full = ["# Akash Talks — full admission guide library", "", "Independent information and counselling. Not an official IEM/UEM examination authority. Guides checked 26 October 2026; official sources can change. Published 2026 fees and exam dates are historical references, not confirmed 2027 notices. This file is an optional reading format, not an indexing or citation guarantee.", "", ...articles.flatMap((a) => [
 `# ${a.title}`, "", `Canonical: https://www.akashtalks.in${a.path}`, `Author: ${a.author}`, `Published: ${a.published}; reviewed: ${a.updated}`, "", a.summary, "",
 ...a.sections.flatMap((section) => [`## ${section.heading}`, "", ...section.paragraphs.flatMap((p) => [p, ""]), ...(section.bullets || []).map((b) => `- ${b}`), ...(section.table ? ["", `| ${section.table.columns.join(" | ")} |`, `| ${section.table.columns.map(() => "---").join(" | ")} |`, ...section.table.rows.map((row) => `| ${row.join(" | ")} |`)] : []), ""]),
 "## Official sources", "", ...a.sources.map((key) => `- [${sources[key].title}](${sources[key].url}): ${sources[key].scope}`), "",
 ...a.faqs.flatMap((faq) => [`## ${faq.question}`, "", faq.answer, ""]), "---", ""
])];
writeFileSync(new URL("../public/llms-full.txt", import.meta.url), `${full.join("\n")}\n`);
console.log(`Synced ${articles.length} published pages to search and optional AI directory.`);
