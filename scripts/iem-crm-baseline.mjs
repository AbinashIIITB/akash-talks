import { readFileSync } from "node:fs";

const end = process.argv[2];
const start = process.argv[3];
if (!end || !validDate(end) || (start !== undefined && (!validDate(start) || start > end))) {
  console.error("Usage: npm run leads:iem-baseline -- YYYY-MM-DD [start YYYY-MM-DD] (inclusive dates in Asia/Kolkata)");
  process.exit(1);
}

function validDate(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === day;
}

function addDays(day, count) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

const origin = process.env.NEXT_PUBLIC_SUPABASE_URL;
const apiKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!origin || !apiKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY using the project environment.");
  process.exit(1);
}

const { articles } = JSON.parse(readFileSync(new URL("../src/content/admissions.json", import.meta.url), "utf8"));
const relatedPaths = new Set(articles
  .filter(({ title }) => /\b(?:iem|uem|iemjee|iemcet)\b/i.test(title))
  .map(({ path }) => path));
const isIemPath = (path) => typeof path === "string"
  && (/^\/(?:iem|uem)(?:\/|$)/.test(path) || relatedPaths.has(path));
const namesIemOrUem = (value) => typeof value === "string"
  && /\b(?:(?:iem|uem)(?:jee|cet)?|(?:institute|university) of engineering (?:and|&) management)\b|আইইএম|ইউইএম/i.test(value);
const hasIemOrUemContext = (row) => namesIemOrUem(row.interested_college)
  || [row.landing, row.guide, row.source_page].some(isIemPath);
const namesIemcet = (value) => typeof value === "string" && /\biem[ -]?cet\b/i.test(value);
const hasIemcetContext = (row) => namesIemcet(row.interested_college)
  || [row.landing, row.guide, row.source_page].some(namesIemcet);
const clickIdFields = ["gclid", "gbraid", "wbraid", "msclkid", "fbclid"];
const taggedFields = ["utm_source", "utm_campaign", "utm_content", "utm_term"];
const hasGoogleAdsClickId = (row) => Boolean(row.gclid?.trim() || row.gbraid?.trim() || row.wbraid?.trim());
const hasGooglePaidTags = (row) => /^(google|google_ads|googleads|adwords)$/i.test(row.utm_source?.trim() ?? "")
  && /^(cpc|ppc|paidsearch|paid_search|paid)$/i.test(row.medium?.trim() ?? "");
const hasGoogleOrMicrosoftAdClickId = (row) => hasGoogleAdsClickId(row) || Boolean(row.msclkid?.trim());
const hasOrganicMedium = (row) => row.medium?.trim().toLowerCase() === "organic";
const isOrganic = (row) => hasOrganicMedium(row) && !hasGoogleOrMicrosoftAdClickId(row);
const isReferral = (row) => row.medium?.trim().toLowerCase() === "referral"
  && !hasGoogleOrMicrosoftAdClickId(row);
const searchReferrer = /^(?:www\.)?(?:google\.(?:com|co\.in)|bing\.com|duckduckgo\.com)$/i;
const isSearchReferrerCandidate = (row) => Boolean(row.landing)
  && !row.medium?.trim()
  && ![...clickIdFields, ...taggedFields].some((field) => row[field]?.trim())
  && searchReferrer.test(row.referrer?.trim() || "");
const isUntaggedReferralCandidate = (row) => {
  const host = row.referrer?.trim().toLowerCase();
  return Boolean(row.landing && host)
    && !row.medium?.trim()
    && ![...clickIdFields, ...taggedFields].some((field) => row[field]?.trim())
    && !searchReferrer.test(host)
    && !/(?:^|\.)akashtalks\.in$/.test(host);
};
const referralChannels = {
  quora: ["quora.com"],
  reddit: ["reddit.com", "redd.it"],
  prothom_kolkata: ["prothomkolkata.com"],
  bartalok: ["bartalok.com"],
  edumanch: ["edumanch.in"],
  classx: ["classx.co.in"],
  youtube: ["youtube.com", "youtu.be"],
  chatgpt: ["chatgpt.com", "chat.openai.com"],
  perplexity: ["perplexity.ai"],
  gemini: ["gemini.google.com"],
  claude: ["claude.ai"],
  copilot: ["copilot.microsoft.com"],
};

function summarizeReferrals(rows, qualificationAvailable) {
  const counts = {};
  for (const row of rows) {
    const tagged = isReferral(row);
    if (!tagged && !isUntaggedReferralCandidate(row)) continue;
    const source = tagged ? row.utm_source?.trim().toLowerCase() : undefined;
    const host = row.referrer?.trim().toLowerCase();
    const match = Object.entries(referralChannels).find(([, domains]) => domains.some((domain) =>
      host === domain || host?.endsWith(`.${domain}`),
    ));
    const channel = (source && Object.hasOwn(referralChannels, source) ? source : match?.[0]) ?? "other";
    const count = counts[channel] ??= { tagged: 0, untaggedCandidates: 0, staffQualified: qualificationAvailable ? 0 : null };
    if (tagged) count.tagged++;
    else count.untaggedCandidates++;
    if (qualificationAvailable && row.btech_qualification === "qualified") count.staffQualified++;
  }
  return counts;
}
const pageSize = 500;
const columns = [
  "source", "status", "caller", "source_page", "interested_college", "landing:utm->>landing_page",
  "guide:utm->>guide_path", "medium:utm->>utm_medium", "referrer:utm->>referrer_host",
  ...[...clickIdFields, ...taggedFields].map((field) => `${field}:utm->>${field}`),
].join(",");

async function readPeriod(first, last) {
  const rows = [];
  let qualificationAvailable = true;
  let mbaQualificationAvailable = true;
  for (let offset = 0; ; offset += pageSize) {
    const filters = new URLSearchParams({
      select: [columns, qualificationAvailable && "btech_qualification", mbaQualificationAvailable && "mba_qualification"].filter(Boolean).join(","),
      order: "created_at.asc,id.asc",
      limit: String(pageSize),
      offset: String(offset),
    });
    filters.append("created_at", `gte.${first}T00:00:00+05:30`);
    filters.append("created_at", `lt.${addDays(last, 1)}T00:00:00+05:30`);
    const url = new URL("/rest/v1/leads", origin);
    const readPage = () => {
      url.search = filters.toString();
      return fetch(url, {
        headers: { apikey: apiKey, Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(15000),
      });
    };
    let response = await readPage();
    while (offset === 0 && [400, 404].includes(response.status)) {
      const error = await response.json().catch(() => ({}));
      if (!["42703", "PGRST204"].includes(error.code)) break;
      if (qualificationAvailable && /\bbtech_qualification\b/.test(error.message ?? "")) {
        qualificationAvailable = false;
      } else if (mbaQualificationAvailable && /\bmba_qualification\b/.test(error.message ?? "")) {
        mbaQualificationAvailable = false;
      } else break;
      filters.set("select", [columns, qualificationAvailable && "btech_qualification", mbaQualificationAvailable && "mba_qualification"].filter(Boolean).join(","));
      response = await readPage();
    }
    if (!response.ok) throw new Error(`CRM read returned HTTP ${response.status}`);
    const page = await response.json();
    rows.push(...page);
    if (page.length < pageSize) return { rows, qualificationAvailable, mbaQualificationAvailable };
  }
}

function isQaRow(row) {
  return row.btech_qualification === "qa" || row.mba_qualification === "qa" || (
    row.utm_source === "owner_qa" &&
    row.medium === "qa" &&
    /^qa_[a-z0-9_]{3,70}$/.test(row.utm_campaign ?? "")
  );
}

function summarize({ rows: storedRows, qualificationAvailable, mbaQualificationAvailable }) {
  const rows = storedRows.filter((row) => !isQaRow(row));
  const qaRows = storedRows.length - rows.length;
  const website = rows.filter(({ source }) => source === "website");
  const btechLandingPages = ["/iem", "/guides/iem-exam-dates", "/iem/exams/iemjee"];
  const paidLandingPages = [
    ...btechLandingPages,
    "/guides/mba-iem-uem",
    "/guides/mba-eligibility-documents-iem-uem",
  ];
  const paidWebsiteRows = website.filter((row) => hasGoogleAdsClickId(row) || hasGooglePaidTags(row));
  const landingCounts = (paths, leads) => Object.fromEntries(paths.map((path) => [
    path, leads.filter((row) => row.landing === path).length,
  ]));
  const clickIdRows = paidWebsiteRows.filter(hasGoogleAdsClickId);
  const paidUtmOnlyRows = paidWebsiteRows.filter((row) => !hasGoogleAdsClickId(row));
  const staffQualifiedPaidRows = paidWebsiteRows.filter((row) => row.btech_qualification === "qualified");
  const sheet = rows.filter(({ source }) => source === "sheet" || source === "import");
  const iemRows = rows.filter(hasIemOrUemContext);
  const iem = website.filter(hasIemOrUemContext);
  const admissionReviewCandidates = iem.filter(({ status }) => status === "Admitted");
  const iemcet = website.filter(hasIemcetContext);
  const iemSheet = sheet.filter(hasIemOrUemContext);
  const iemWebsiteByPath = website.filter((row) => [row.landing, row.guide, row.source_page].some(isIemPath));
  const iemWebsiteByInterest = website.filter((row) => namesIemOrUem(row.interested_college));
  const iemSheetByPath = sheet.filter((row) => [row.landing, row.guide, row.source_page].some(isIemPath));
  const iemSheetByInterest = sheet.filter((row) => namesIemOrUem(row.interested_college));
  const namedInterest = rows.filter((row) => namesIemOrUem(row.interested_college));
  const qualified = iemRows.filter((row) => row.btech_qualification === "qualified");
  const statusCounts = {};
  for (const state of ["New", "Contacted", "Interested", "Admitted", "Closed"]) {
    statusCounts[state] = iemRows.filter(({ status }) => status === state).length;
  }
  return {
    allStoredRows: storedRows.length,
    qaRowsExcluded: qaRows,
    sheetRows: rows.filter(({ source }) => source === "sheet").length,
    websiteRows: website.length,
    websiteRowsWithSubmissionPage: website.filter((row) => !!row.source_page).length,
    websiteRowsWithFirstTouch: website.filter((row) => !!row.landing).length,
    websiteRowsWithGuide: website.filter((row) => !!row.guide).length,
    websiteRowsWithMedium: website.filter((row) => !!row.medium).length,
    websiteRowsWithReferrer: website.filter((row) => !!row.referrer).length,
    websiteRowsWithGoogleAdsClickId: website.filter(hasGoogleAdsClickId).length,
    googlePaidWebsiteEnquiries: {
      total: paidWebsiteRows.length,
      newWithoutAssignedCaller: paidWebsiteRows.filter((row) => row.status === "New" && !row.caller?.trim()).length,
      byCrmStatus: Object.fromEntries(["New", "Contacted", "Interested", "Admitted", "Closed"].map((status) => [
        status, paidWebsiteRows.filter((row) => row.status === status).length,
      ])),
      withClickId: clickIdRows.length,
      withPaidTagsOnly: paidUtmOnlyRows.length,
      byFirstLandingPage: landingCounts(paidLandingPages, paidWebsiteRows),
      clickIdsByFirstLandingPage: landingCounts(paidLandingPages, clickIdRows),
      paidTagsOnlyByFirstLandingPage: landingCounts(paidLandingPages, paidUtmOnlyRows),
      otherOrMissingFirstLandingPage: paidWebsiteRows.filter((row) => !paidLandingPages.includes(row.landing)).length,
      staffQualifiedBTech: qualificationAvailable ? staffQualifiedPaidRows.length : null,
      staffQualifiedMba: mbaQualificationAvailable
        ? paidWebsiteRows.filter((row) => row.mba_qualification === "qualified").length : null,
      staffQualifiedBTechByFirstLandingPage: qualificationAvailable ? landingCounts(btechLandingPages, staffQualifiedPaidRows) : null,
    },
    rowsNamingIemOrUemInCollegeField: namedInterest.length,
    websiteRowsNamingIemOrUemInCollegeField: namedInterest.filter((row) => row.source === "website").length,
    sheetOrImportRowsNamingIemOrUemInCollegeField: namedInterest.filter((row) => row.source === "sheet" || row.source === "import").length,
    sheetOrImportRowsWithGuide: sheet.filter((row) => !!row.guide).length,
    iemOrUemSheetOrImportRows: iemSheet.length,
    iemOrUemSheetOrImportRowsByPath: iemSheetByPath.length,
    iemOrUemSheetOrImportRowsByCollegeInterest: iemSheetByInterest.length,
    iemOrUemSheetOrImportExplicitOrganicRows: iemSheet.filter(isOrganic).length,
    iemOrUemSheetOrImportExplicitReferralRows: iemSheet.filter(isReferral).length,
    iemOrUemSheetOrImportUntaggedSearchReferrerCandidates: iemSheet.filter(isSearchReferrerCandidate).length,
    iemOrUemWebsiteRows: iem.length,
    iemOrUemWebsiteAdmissionReviewCandidates: {
      total: admissionReviewCandidates.length,
      googlePaid: paidWebsiteRows.filter((row) => admissionReviewCandidates.includes(row)).length,
      explicitOrganic: admissionReviewCandidates.filter(isOrganic).length,
      explicitReferral: admissionReviewCandidates.filter(isReferral).length,
      scope: "CRM Admitted status within the enquiry cohort. Verify the institution and enrolment before counting a confirmed IEM admission.",
    },
    iemOrUemWebsiteRowsByPath: iemWebsiteByPath.length,
    iemOrUemWebsiteRowsByCollegeInterest: iemWebsiteByInterest.length,
    iemOrUemWebsiteRowsWithGoogleAdsClickId: iem.filter(hasGoogleAdsClickId).length,
    iemcetWebsiteRows: iemcet.length,
    iemcetWebsiteExplicitOrganicRows: iemcet.filter(isOrganic).length,
    iemcetWebsiteExplicitReferralRows: iemcet.filter(isReferral).length,
    iemOrUemExplicitOrganicRows: iem.filter(isOrganic).length,
    iemOrUemExplicitReferralRows: iem.filter(isReferral).length,
    iemOrUemWebsiteUntaggedReferralCandidates: iem.filter(isUntaggedReferralCandidate).length,
    iemOrUemReferralsByChannel: summarizeReferrals(iemRows, qualificationAvailable),
    iemOrUemWebsiteUntaggedSearchReferrerCandidates: iem.filter(isSearchReferrerCandidate).length,
    rowsWithOrganicMediumAndAdClickId: rows.filter((row) => hasOrganicMedium(row) && hasGoogleOrMicrosoftAdClickId(row)).length,
    iemBTechReview: qualificationAvailable ? {
      qualified: qualified.length,
      qualifiedExplicitOrganic: qualified.filter(isOrganic).length,
      qualifiedUntaggedSearchCandidates: qualified.filter(isSearchReferrerCandidate).length,
      qualifiedExplicitReferral: qualified.filter(isReferral).length,
      qualifiedUntaggedWebsiteReferralCandidates: qualified.filter((row) => row.source === "website" && isUntaggedReferralCandidate(row)).length,
      wrongFit: iemRows.filter((row) => row.btech_qualification === "wrong_fit").length,
      duplicates: iemRows.filter((row) => row.btech_qualification === "duplicate").length,
      unreachable: iemRows.filter((row) => row.btech_qualification === "unreachable").length,
      allRowsUnreviewed: iemRows.filter((row) => !row.btech_qualification).length,
    } : null,
    iemOrUemCrmStatuses: statusCounts,
    iemOrUemOtherStatusRows: iemRows.length - Object.values(statusCounts).reduce((sum, n) => sum + n, 0),
  };
}

try {
  const periods = start ? [{ first: start, last: end }] : [
    { first: addDays(end, -27), last: end },
    { first: addDays(end, -55), last: addDays(end, -28) },
  ];
  const report = await Promise.all(periods.map(async ({ first, last }) => ({
    first,
    last,
    ...summarize(await readPeriod(first, last)),
  })));
  console.log(JSON.stringify({
    timezone: "Asia/Kolkata",
    scope: "Stored rows by enquiry date. The raw stored total includes QA, and the other enquiry metrics exclude staff-marked QA and rows carrying all three owner QA campaign tags. IEMCET rows match an explicit IEMCET name or page path and can overlap the broader IEM/UEM counts. Explicit organic and referral exclude Google and Microsoft Ads click IDs. Untagged external referrers are channel candidates and do not validate an individual backlink. Only staff-reviewed rows count as qualified. Null review data means the migration is unavailable.",
    ...(start ? { selectedPeriod: report[0] } : { current28Days: report[0], previous28Days: report[1] }),
  }, null, 2));
} catch (error) {
  console.error(`CRM baseline unavailable: ${error.message}`);
  process.exitCode = 1;
}
