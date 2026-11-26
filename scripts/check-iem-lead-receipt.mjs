const [id, campaign] = process.argv.slice(2);
if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id ?? "") ||
    !/^qa_[a-z0-9_]{3,70}$/.test(campaign ?? "")) {
  console.error("Usage: node --env-file-if-exists=.env.local scripts/check-iem-lead-receipt.mjs <lead UUID> <qa_campaign>");
  process.exit(1);
}

const origin = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!origin || !key) {
  console.error("The project Supabase environment is required.");
  process.exit(1);
}

try {
  const url = new URL("/rest/v1/leads", origin);
  url.search = new URLSearchParams({
    id: `eq.${id}`,
    "utm->>utm_campaign": `eq.${campaign}`,
    select: "source,source_page,landing:utm->>landing_page,guide:utm->>guide_path,medium:utm->>utm_medium",
    limit: "1",
  }).toString();
  const response = await fetch(url, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    console.error(`CRM read returned HTTP ${response.status}.`);
    process.exit(1);
  }
  const [receipt] = await response.json();
  if (!receipt) {
    console.error("No CRM row matched both the lead ID and QA campaign. If Sheets accepted the form first, check the Sheet receipt and subsequent CRM sync.");
    process.exit(1);
  }
  const checks = {
    websiteSource: receipt.source === "website",
    landingPage: receipt.landing === "/iem/exams/iemjee",
    guidePath: receipt.guide === "/iem/exams/iemjee/eligibility",
    submissionPage: receipt.source_page === "/contact",
    qaMedium: receipt.medium === "qa",
  };
  for (const [field, ok] of Object.entries(checks)) console.log(`${ok ? "PASS" : "FAIL"} ${field}`);
  if (Object.values(checks).some((ok) => !ok)) process.exitCode = 1;
} catch {
  console.error("CRM receipt lookup failed.");
  process.exitCode = 1;
}
