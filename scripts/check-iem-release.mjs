const canonicalOrigin = new URL("https://www.akashtalks.in");
const origin = new URL(process.env.IEM_CHECK_ORIGIN || canonicalOrigin);
const redirects = [
  ["/iem/direct-admission", "/guides/iem-exam-counselling"],
  ["/guides/direct-admission", "/guides/iem-exam-counselling"],
  ["/iem/routes/direct-counselling", "/guides/iem-exam-counselling"],
  ["/iem/fees", "/iem/salt-lake/fees"],
  ["/iem/new-town", "/uem/kolkata"],
  ["/guides/iemjee-counselling-seat-acceptance-fee-payment-guide", "/iem/salt-lake/fees"],
  ["/guides/iem-admission-through-iemjee-or-wbjee-a-decision-guide", "/blog/wbjee-vs-iemjee-admission-strategy"],
  ["/guides/iemjee-syllabus-role-of-english-and-communication", "/iem/exams/iemjee"],
  ["/guides/iemjee-2027-iem-salt-lake-vs-uem-kolkata-difference", "/iem/compare/salt-lake-vs-new-town"],
  ["/guides/iemjee-2027-score-for-all-uem-and-iem-campuses", "/iem/exams/iemjee"],
  ["/iem/exams/iemjee-2027/eligibility", "/iem/exams/iemjee/eligibility"],
  ["/iem/exams/iemjee-2027/dates", "/guides/iem-exam-dates"],
  ["/iem/routes/wbjee", "/guides/iem-wbjee-route"],
  ["/iem/exams/iemjee-2027/centers", "/iem/exams/iemjee/centres"],
  ["/iem/exams/iemjee-2027", "/iem/exams/iemjee"],
  ["/iem/exams/iemjee-2027/apply", "/guides/iem-exam-apply"],
  ["/iem/exams/iemjee-2027/pattern", "/iem/exams/iemjee/pattern"],
];
const guideTitles = [
  ["/iem", "IEM Kolkata Admission 2027: Courses, Eligibility & Fees"],
  ["/guides/iem-exam-counselling", "IEM Direct Admission 2027: B.Tech Routes & Offer Checks"],
  ["/iem/exams/iemjee", "IEMJEE 2027: Exam Date, Registration & B.Tech Eligibility"],
  ["/iem/exams/iemjee/pattern", "IEMJEE 2027 Exam Pattern: B.Tech Questions and Marking"],
  ["/guides/iem-exam-apply", "IEMJEE 2027 Registration: Official Application and Documents"],
  ["/guides/iem-exam-dates", "IEMJEE 2027 Exam Date, Online Slots and Application Deadline"],
  ["/guides/iem-exam-admit-card", "IEMJEE 2027 Admit Card: Download and Exam Day Checklist"],
  ["/guides/iem-exam-result", "IEMJEE 2027 Result: Official Link and B.Tech Counselling Steps"],
  ["/uem/kolkata", "IEM New Town B.Tech Admission: UEM Kolkata Campus Guide"],
  ["/iem/compare/salt-lake-vs-new-town", "IEM Salt Lake vs UEM Kolkata New Town for B.Tech"],
  ["/iem/exams/iemjee/centres", "IEMJEE 2027 Exam Centres in Kolkata and West Bengal"],
];
const plannerPath = "/tools/admission-budget";
const plannerGuidePaths = ["/iem/salt-lake/fees", "/uem/kolkata/fees", "/iem/compare/salt-lake-vs-new-town"];

async function get(path) {
  return fetch(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(15000) });
}

function report(ok, description) {
  console.log(`${ok ? "PASS" : "FAIL"} ${description}`);
  if (!ok) process.exitCode = 1;
}

async function checkRedirect(source, destination) {
  const response = await get(`${source}?utm_source=qa_navigation`);
  const location = response.headers.get("location");
  const resolved = location ? new URL(location, origin) : null;
  report(
    [301, 308].includes(response.status) && resolved?.origin === origin.origin && resolved.pathname === destination
      && resolved.searchParams.get("utm_source") === "qa_navigation",
    `${source} returned ${response.status}${location ? ` to ${location}` : ""} (expected permanent redirect to ${destination} preserving the UTM)`,
  );
}

async function checkGuide(path, expectedTitle) {
  const response = await get(path);
  const html = await response.text();
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] || "(missing title)";
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
  report(response.ok && title.replace(/&amp;/g, "&").includes(expectedTitle) && canonical === new URL(path, canonicalOrigin).href,
    `${path} returned ${response.status}, title "${title}", canonical ${canonical || "(missing)"}`);
}

async function checkPlanner() {
  const response = await get(plannerPath);
  const html = await response.text();
  for (const id of ["written-tuition", "fee-letter-checklist", "bengali-fee-checklist"]) {
    report(response.ok && html.includes(`id="${id}"`), `${plannerPath} renders ${id} (HTTP ${response.status})`);
  }
}

async function checkPlannerLink(path) {
  const response = await get(path);
  const html = await response.text();
  report(response.ok && /<a\s[^>]*href="\/tools\/admission-budget"[^>]*>IEM and UEM B\.Tech budget planner<\/a>/.test(html),
    `${path} links to the budget planner in the guide body (HTTP ${response.status})`);
}

async function checkLeadBundles() {
  const response = await get("/contact");
  if (!response.ok) throw new Error(`/contact returned ${response.status}`);
  const html = await response.text();
  const scripts = new Set([...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/gi)]
    .map(([, src]) => new URL(src, origin))
    .filter((url) => url.origin === origin.origin && /^\/_next\/static\/.*\.js$/.test(url.pathname))
    .map((url) => url.pathname + url.search));
  if (!scripts.size) throw new Error("/contact did not load any first-party Next.js scripts");

  const bundles = await Promise.all([...scripts].map(async (path) => {
    const script = await get(path);
    if (!script.ok) throw new Error(`${path} returned ${script.status}`);
    return script.text();
  }));
  report(bundles.some((bundle) => bundle.includes("/api/contact") && bundle.includes("sourcePage") && bundle.includes("leadId")),
    "/contact client contains the submission page and saved lead receipt fields");
  report(bundles.some((bundle) => bundle.includes("transaction_id") && bundle.includes("generate_lead")),
    "/contact scripts contain the Ads transaction ID and GA4 lead event");
  report(!bundles.some((bundle) => /["']user_data["']/.test(bundle)),
    `/contact first-party scripts contain no Google user_data marker (${scripts.size} scripts checked)`);
}

async function checkSitemap() {
  const index = await get("/sitemap.xml");
  if (!index.ok) throw new Error(`sitemap index returned ${index.status}`);
  const locations = [...(await index.text()).matchAll(/<loc>([^<]+)<\/loc>/g)];
  const guideMaps = locations.map(([, url]) => new URL(url)).filter((url) => /^\/sitemaps\/(?:guides|blog)-\d+\.xml$/.test(url.pathname));
  if (!guideMaps.some((url) => url.pathname.startsWith("/sitemaps/guides-"))) throw new Error("no guides sitemap found");
  if (!guideMaps.some((url) => url.pathname.startsWith("/sitemaps/blog-"))) throw new Error("no blog sitemap found");
  const pages = new Set((await Promise.all(guideMaps.map(async ({ pathname }) => {
    const response = await get(pathname);
    if (!response.ok) throw new Error(`${pathname} returned ${response.status}`);
    return [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  }))).flat());
  for (const [source, destination] of redirects) {
    report(!pages.has(source) && pages.has(destination), `guide and blog sitemaps exclude ${source} and include ${destination}`);
  }
}

const checks = await Promise.allSettled([
  ...redirects.map(([source, destination]) => checkRedirect(source, destination)),
  ...guideTitles.map(([path, title]) => checkGuide(path, title)),
  checkPlanner(),
  ...plannerGuidePaths.map(checkPlannerLink),
  checkLeadBundles(),
  checkSitemap(),
]);
for (const check of checks) {
  if (check.status === "rejected") report(false, check.reason.message);
}
