import { readFileSync, writeFileSync } from "node:fs";
const { articles, sources, hiddenArticlePaths = [] } = JSON.parse(readFileSync(new URL("../src/content/admissions.json", import.meta.url)));
const redirects = JSON.parse(readFileSync(new URL("../src/content/guide-redirects.json", import.meta.url)));
const hidden = new Set(hiddenArticlePaths);
const redirected = new Set(Object.keys(redirects));
const publishedArticles = articles.filter(({ path }) => !hidden.has(path) && !redirected.has(path));
writeFileSync(new URL("../src/content/search-index.json", import.meta.url), `${JSON.stringify(publishedArticles.map(({ path, title, description, category }) => ({ path, title, description, category })), null, 2)}\n`);
const lines = ["# Akash Talks", "", "> Independent college admission information and counselling. Not an official IEM or UEM examination authority.", "", "Facts retain their campus, programme and cycle scope. 2026 references are historical; 2027 notices require confirmation. This optional directory is not a Google ranking mechanism.", "", "## Editorial and sources", "- [Editorial policy](https://www.akashtalks.in/editorial-policy)", "- [Official sources](https://www.akashtalks.in/sources)", "", "## Full text", "- [Full guide text](https://www.akashtalks.in/llms-full.txt): Sourced text, tables and review dates for every published guide.", "", "## Published guides", ...publishedArticles.map((a) => `- [${a.title}](https://www.akashtalks.in${a.path}): ${a.description}`)];
writeFileSync(new URL("../public/llms.txt", import.meta.url), `${lines.join("\n")}\n`);
const full = ["# Akash Talks — full admission guide library", "", "Independent information and counselling. The live canonical guide contains the current published version. Check the review date and official sources for each guide, and confirm that any fee or exam notice applies to your campus, programme and intake.", "", ...publishedArticles.flatMap((a) => [
 `# ${a.title}`, "", `Canonical: https://www.akashtalks.in${a.path}`, `Author: ${a.author}`, `Published: ${a.published}; reviewed: ${a.updated}`, "", a.summary, "",
 ...a.sections.flatMap((section) => [`## ${section.heading}`, "", ...section.paragraphs.flatMap((p) => [p, ""]), ...(section.bullets || []).map((b) => `- ${b}`), ...(section.table ? ["", `| ${section.table.columns.join(" | ")} |`, `| ${section.table.columns.map(() => "---").join(" | ")} |`, ...section.table.rows.map((row) => `| ${row.join(" | ")} |`)] : []), ""]),
 "## Official sources", "", ...a.sources.map((key) => `- [${sources[key].title}](${sources[key].url}): ${sources[key].scope}`), "",
 ...a.faqs.flatMap((faq) => [`## ${faq.question}`, "", faq.answer, ""]), "---", ""
])];
writeFileSync(new URL("../public/llms-full.txt", import.meta.url), `${full.join("\n")}\n`);
console.log(`Synced ${publishedArticles.length} published pages to search and optional AI directory.`);
