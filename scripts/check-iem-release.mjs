const origin = new URL(process.env.IEM_CHECK_ORIGIN || "https://www.akashtalks.in");
const redirects = [
  ["/iem/direct-admission", "/guides/iem-exam-counselling"],
  ["/iem/fees", "/iem/salt-lake/fees"],
  ["/iem/new-town", "/uem/kolkata"],
  ["/guides/iemjee-counselling-seat-acceptance-fee-payment-guide", "/iem/salt-lake/fees"],
  ["/guides/iem-admission-through-iemjee-or-wbjee-a-decision-guide", "/blog/wbjee-vs-iemjee-admission-strategy"],
];
const guideTitles = [
  ["/iem/exams/iemjee", "IEMJEE 2027: IEM Kolkata B.Tech Entrance Exam"],
  ["/guides/iem-exam-dates", "IEMJEE 2027 Exam Date, Online Slots and Application Deadline"],
  ["/guides/iem-exam-result", "IEMJEE 2027 Result: Official Link and B.Tech Counselling Steps"],
  ["/uem/kolkata", "IEM New Town B.Tech Admission: UEM Kolkata Campus Guide"],
  ["/iem/compare/salt-lake-vs-new-town", "IEM Salt Lake vs UEM Kolkata New Town for B.Tech"],
  ["/iem/exams/iemjee/centres", "IEMJEE 2027 Exam Centres in Kolkata and West Bengal"],
];

async function get(path) {
  return fetch(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(15000) });
}

function report(ok, description) {
  console.log(`${ok ? "PASS" : "FAIL"} ${description}`);
  if (!ok) process.exitCode = 1;
}

async function checkRedirect(source, destination) {
  const response = await get(source);
  const location = response.headers.get("location");
  const resolved = location ? new URL(location, origin) : null;
  report(
    [301, 308].includes(response.status) && resolved?.origin === origin.origin && resolved.pathname === destination,
    `${source} returned ${response.status}${location ? ` to ${location}` : ""} (expected permanent redirect to ${destination})`,
  );
}

async function checkGuide(path, expectedTitle) {
  const response = await get(path);
  const html = await response.text();
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] || "(missing title)";
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
  report(response.ok && title.includes(expectedTitle) && canonical === new URL(path, origin).href,
    `${path} returned ${response.status}, title "${title}", canonical ${canonical || "(missing)"}`);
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
  checkSitemap(),
]);
for (const check of checks) {
  if (check.status === "rejected") report(false, check.reason.message);
}
