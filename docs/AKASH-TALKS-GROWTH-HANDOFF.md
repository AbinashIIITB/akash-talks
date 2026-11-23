# Akash Talks | B.Tech admissions growth handoff

Owner brief, live checks and execution plan • 23 November 2026 • Asia/Kolkata • 90-day review on 20 February 2027

## Start here, Sol or Luna

**Project goal through 20 February 2027.** Execute this handoff to grow qualified B.Tech counselling enquiries from West Bengal Class 12 students and droppers. Verify enquiry delivery and attribution, then operate paid search within ₹1,000 combined average daily budget. Compare 28-day Search Console, GA4 and CRM results; improve IEMJEE, campus and fee guides, sitemap/indexing health, earned referral links, and accurate English and Bengali AI citations. Record spend per qualified enquiry, verified placements, outcomes and blockers at the 90-day review. This file is the execution brief for each successor model.

Work on `AbinashIIITB/akash-talks`, branch `master`, for the independent counselling business at `www.akashtalks.in`. The owner wants contactable B.Tech admission enquiries from Class 12 students and gap-year applicants in West Bengal. Parents researching on their behalf also use these pages. Bengali and English matter. Admissions and exam decisions belong to IEM/UEM. Keep that distinction clear wherever someone might mistake a counselling form for an official application.

The spending instruction is **₹1,000 combined average per day** across active campaigns. All figures below are INR. The earlier ₹20,000 spend and zero usable leads are the owner's experience. Reconcile that with actual CRM records. The approved production workflow for website code is to test and push to GitHub. The owner handles deployment. CMS publishing is a separate live change.

**First assignment:** verify production lead capture, reconcile the two historical Google-hosted submissions, and test conversion firing. The B.Tech ad is approved, but its campaign is paused. Once the lead path is verified, resume B.Tech within the combined budget. Keep MBA and Demand Gen paused. Advance organic work while a production fix or channel permission is pending.

Work one numbered ticket at a time. Read live state before any write. For an Ads mutation, record existing values and resource names, run the same operation with `validateOnly: true`, apply once, then query the resource again. Record what changed and how to restore the previous settings. For a CMS edit use draft, preview, publish, then verify the public URL. Retain existing user edits. Label results **observed**, **proposed**, or **blocked**. A submission is distinct from a published backlink; an Ads event is distinct from a qualified lead.

## 1. Verify the lead path before buying traffic

- [ ] Check the deployed revision or public build evidence. Git commit `dc0270c` contains the fixes; the 23 Nov checkout has `d17b6e3` above it. The initial production deployment for `dc0270c` was blocked on Vercel commit-author access. A later GitHub commit alone does not prove production contains it. Report deployment issues to the owner.
- [x] Deployment evidence updated 23 Nov. The [production workflow for c324449](https://github.com/AbinashIIITB/akash-talks/actions/runs/45046610835) succeeded and that revision includes `dc0270c`. Continue with the live form and CRM test. The successful deployment establishes delivery of the code, not a successful enquiry.
- [ ] Check first-touch attribution across two pages. The contact form sends `campaign`, `source`, `gclid` and `landingPage` at the top level, while `utmFrom` in `src/lib/cms/leads-store.ts` reads nested `body.utm` and the submitting page’s referrer URL query. Tags can disappear when the visitor moves from the guide to `/contact`. Use a labelled referral URL, navigate naturally, then verify the CRM retained the original guide, source, medium, campaign and content. If missing, align the payload and reader while preserving existing callers. Regression-test both direct form entry and guide-to-contact navigation. Keep submission page and original landing page distinct.
- [ ] Test on mobile from `/iem/exams/iemjee`, `/iem/exams/iemjee/eligibility` and `/guides/iem-exam-dates`. Follow “Request counselling”. Inspect the guide title, path, phone validation, submit feedback, thank-you route and the ability to reach a person. Test the admissions page independently because it uses a different form. Verify clicks to call and WhatsApp on mobile.
- [ ] Use one labelled QA submission with a business-controlled contact agreed for testing. Coordinate with whoever receives alerts. Do not use a student's details, click a paid ad, or invent a GCLID. Use a unique QA marker and a tagged URL. Verify the timestamp and marker in the admin/Sheet, the receiving counsellor's queue, and the guide/landing page and attribution fields. Mark it as QA and exclude it from reporting.
- [ ] Open Tag Assistant on the actual landing page. Trace one successful submit and one validation failure. Confirm exactly one Ads event with destination `AW-18090757488/mTBMCJ_RsbgdEPCarLJD` after storage succeeds, plus one intended GA4 lead event. Reloading thank-you, clicking WhatsApp, focusing the form, and validation failure should produce zero Ads lead events. Check both GTM containers, GA4 DebugView, and the root layout's direct gtag calls. Record the **published** container and tag IDs. Direct navigation in a test can verify firing; paid attribution requires real eligible ad traffic.
- [ ] Trace both historical “Lead form - Submit” events through Google Ads' hosted form asset and its export/webhook history. Check CRM intake and the response owner. If the lead details have expired or cannot be recovered, record that. Avoid counting them twice if located in both Sheets and Supabase. Review the hosted asset's association before resuming because it can still collect forms even after campaign bidding switches to website leads.
- [ ] Define a qualified lead with the admissions team. Suggested working definition: unique, reachable student or guardian seeking first-year B.Tech guidance for the target intake with relevant Bengal/IEM interest. Record qualification reason and contact outcome. Keep test, duplicate, wrong-course, unreachable, raw enquiry and qualified counts distinct. Cost per qualified lead = attributable spend divided by qualified enquiries. With zero qualified leads, report spend and zero leads, leaving cost per qualified lead undefined.

**Two failure modes already fixed in Git:** Supabase could skip an insert and still return a fulfilled promise; the Sheets webhook could return HTTP 200 with an error in its JSON. Both routes should now acknowledge success only when at least one primary store confirms the write. The public Ads conversion label was also corrected in CMS. The previous code passed 26 repository tests, type checking and eight mocked storage-outcome checks. Those tests do not establish live delivery.

**Attribution update, 23 Nov.** All six website enquiry forms now send the session's attribution in the CRM writer's `utm` field. The submission path is still stored in `source_page`. Original landing path and external referrer hostname are captured for untagged arrivals, and older form payloads retain their original field support. A mocked CRM insert verified a tagged YouTube referral, an organic arrival and an older open tab. Verification against the deployed form and Google Ads tag remains pending.

**Production blocker, 23 Nov.** The [workflow for `41fc4e2`](https://github.com/AbinashIIITB/akash-talks/actions/runs/45115659135) built successfully but Vercel rejected deployment `dpl_DuwtQcmLJveVnZuhQ3K8qh6DDdH6` with `TEAM_ACCESS_REQUIRED`: the commit author lacks access to the Vercel team. Therefore `41fc4e2` is **not verified live**. The last verified successful workflow remains `c324449`. The owner must arrange an authorized deployment or give the commit author the required team access, then provide the deployed revision for a production form test. Do not resume paid traffic on the strength of the GitHub push or successful build alone.

## 2. Paid search | account and relaunch

**Live snapshot on 23 Nov.** Customer `567-248-9939`, project `akash-talks-ads-9157`, currency INR. Campaign `24467446445` (“IEMJEE B.Tech Leads | West Bengal”) is paused, configured for ₹1,000/day, Maximize Conversions with ₹499 target CPA. Ad group `200873725614`; RSA `831748691945` is **reviewed and approved**. Final URL is `https://www.akashtalks.in/iem/exams/iemjee`. MBA `24407734782` is paused at a configured ₹100/day. The average daily spend commitments of enabled campaigns must sum to at most ₹1,000. On some days Google can spend up to twice the average for most campaigns. Report daily actuals separately. [Google budget rules](https://support.google.com/google-ads/answer/6385083)

**Historical evidence.** In the 30-day Ads report checked 22 Nov, MBA spent ₹3,712.50 on 331 clicks with 57 conversions, all page views. B.Tech spent ₹3,276.01 on 72 clicks with two hosted submissions. Paused Demand Gen spent ₹14,077.65 on 2,602 clicks with zero reported conversions. These windows are separate from the organic baseline. The website form goal is now biddable on B.Tech; the hosted form goal is excluded from bidding. The ₹499 target is an inherited bidding setting, not an observed qualified CPA.

**Targeting.** Verify state `geoTargetConstants/20472` (West Bengal), positive location setting `PRESENCE`, English `1000`, Bengali `1056`, and Search-only network settings. The MBA account history included out-of-state places such as Patna, Ranchi and Tripura. Do not copy its location list wholesale. Start with statewide coverage. Inspect actual user-location spend and leads for Kolkata/Bidhannagar, Howrah, Kharagpur, Siliguri, Durgapur, Bankura, Asansol, Kalyani, Bolpur and Haldia before splitting districts. Campaign geo targets, exam centres and teaching campuses are three different things. Use contextual exam intent; follow Google's protections for teenagers. [Teen ad protections](https://support.google.com/adspolicy/answer/12205906)

### Keyword inventory and decisions

The following are enabled criterion texts in the paused B.Tech ad group, re-read 23 Nov. Refresh before changing them. Brackets here mean exact, quotation marks mean phrase; do not include the punctuation in API keyword text.

- **Exact:** iem fee structure; iemjee; iem kolkata btech admission; iem kolkata btech fees; imjee; iem direct admission btech; iem new town btech admission; uem new town btech admission; institute of engineering and management btech admission; iemjee counselling; iemjee 2027; iemjee btech admission; iem salt lake btech admission.
- **Phrase:** engineering admission consultancy; iem kolkata admission; iem fee structure; iem admission; admission in iem; iem btech admission; iem kolkata fees; iem fees; iem salt lake admission; iem btech fees; iem admission fees; iem direct admission; btech admission in kolkata; iem college admission; iemjee admission; iem salt lake fees; iem admission 2027; iemjee counselling; iemjee 2027; iem jee counselling; iem admission consultant.
- **First review:** inspect search terms for the generic consultancy and Kolkata B.Tech phrases and the typo “imjee”. Preserve terms driving qualified enquiries. Reduce exposure to generic searches consuming spend without relevant enquiries. Previously, the generic exact “btech admission 2027” cost ₹693.31 for 13 clicks and zero conversions. Recheck before restoring it.
- **Proposed Bengali test:** আইইএম কলকাতা বি টেক ভর্তি, আইইএম জেইই ২০২৭, আইইএম কলকাতার ফি. Have a Bengali speaker check natural phrasing and inspect actual query volume. Start with exact matches, validate with UTF-8 input, and read back the stored text. The earlier Bengali mutation failed validation. Bengali language targeting is live in the configuration, but these script keywords were not installed.
- **Candidate negatives for the B.Tech campaign:** inspect actual terms containing MBA, MCA, BBA, BCA, IEMCET, jobs, recruitment, employee login, and student ERP. Add a narrow exact or phrase negative only when the term clearly conflicts with first-year B.Tech counselling. Preserve legitimate “fees”, “eligibility”, “application”, “result” and “counselling” traffic for inspection. Never apply a blanket negative across the account from this list. Route IEMCET and broad IEM/UEM searches to suitable organic pages.
- **Review loop:** export search term, matched keyword, cost, clicks, landing page and qualified count. Examine every material spend item early in relaunch. Keep a dated change log. Test one major bidding or targeting change at a time. With sparse leads, use aggregate evidence and counsellor feedback before imposing a tighter target CPA. If forms break or test submissions are counted as leads, pause serving and repair the measurement path.

### Ads and assets

**Approved RSA headlines:** IEMJEE 2027 B.Tech Guide • IEM Kolkata B.Tech Advice • Class 12 & Gap Year Help • IEM Salt Lake & New Town • West Bengal B.Tech Guidance • Ask About Branches & Fees • Talk to Akash Talks • Independent Admission Help • Check IEMJEE Dates & Routes.

**Approved descriptions:**
1. Explore IEMJEE 2027, campus choices and B.Tech admission routes. Request counselling.
2. In Class 12 or taking a gap year? Ask Akash Talks about eligibility, branches and fees.
3. Compare IEM Salt Lake and New Town. Get independent guidance before you apply.

**Asset associations:** B.Tech campaign has six enabled sitelinks, four callouts, two images, one hosted lead form, one business name, one call and one logo. At account level there is also a call and a logo. No enabled ad-group assets appeared in the inventory. Enabled association is distinct from policy approval or actual serving. Export asset IDs, text, URLs, phone, review status and association source in Ads UI before editing; individual sitelink and callout text was not verified. Avoid adding duplicates. [Responsive search ads](https://support.google.com/google-ads/answer/9921843)

**Asset work order:** compare existing sitelinks against these proposed labels and destinations. Verify each URL on mobile and check the canonical. Use distinct relevant pages: “IEMJEE Eligibility” → `/iem/exams/iemjee/eligibility`; “IEMJEE Exam Dates” → `/guides/iem-exam-dates`; “IEM Salt Lake” → `/iem/salt-lake`; “New Town Campus” → `/uem/kolkata`; “IEM Fees Guide” → `/iem/fees`; “Request Counselling” → `/contact?guide=%2Fiem%2Fexams%2Fiemjee`. Suggested callouts to compare: “Independent Guidance”, “Compare Campus Options”, “Class 12 & Gap Year”, “B.Tech Branch Guidance”. Confirm every claim. Verify the call number against the business contact page and actual staffed hours. Use business-owned or licensed images, an accurate business name and Akash Talks branding. Keep official branding and promises of guaranteed admission out of independent counselling ads.

**Bengali creative draft for human review:** headline “IEMJEE ২০২৭ ভর্তি সহায়তা”; description “IEM কলকাতায় বি টেক পড়তে চান? যোগ্যতা, শাখা ও ফি নিয়ে আকাশ টকসের সঙ্গে কথা বলুন।” Check Google character limits and landing-page language before submission. Introduce as a measured variant. Keep the approved English ad available. Follow policy review through to an actual approved and serving status.

## 3. Organic search | pages and factual research

Work on existing canonical pages first. Use Search Console URL Inspection to check Google-selected canonical and indexing. Test HTTPS status, one-hop redirects, robots, metadata, internal links and sitemap inclusion separately. Only canonical indexable pages belong in XML. “Discovered” is a sitemap count; “indexed” requires indexing evidence.

| Query family (include natural spelling variants in reports) | Preferred page on www.akashtalks.in | Improvement to verify |
| --- | --- | --- |
| IEMJEE 2027, IEM JEE, IMJEE | /iem/exams/iemjee | Independent B.Tech overview, official application and visible counselling CTA |
| IEMJEE eligibility, Class 12, gap year | /iem/exams/iemjee/eligibility | Subject, intake and branch criteria with evidence; flag unknown gap-year rules |
| IEMJEE date, exam centre | /guides/iem-exam-dates and /iem/exams/iemjee/centres | Distinguish online slots and offline venues; link to booking and admit card |
| IEMCET 2027 | /iem/exams/iemcet | Explain programme scope and link B.Tech students to IEMJEE |
| IEM, Institute of Engineering and Management, IEM Kolkata admission | /iem | Campus comparison, courses and admission routes |
| IEM Salt Lake, Institute of Engineering and Management Salt Lake | /iem/salt-lake | Campus-specific B.Tech choices, location and documented fees |
| IEM New Town, IEM Newtown, UEM Newtown, UEM | /uem/kolkata and /uem | Verify institutional naming against official sources; direct readers to the right campus |
| IEM direct admission | /iem/direct-admission | Written offer, eligibility and official route; explain independent assistance |
| IEM fees, IEM B.Tech fees | /iem/fees | Year, campus, branch, tuition, deposits and refund terms clearly sourced |

**Market facts and limits.** IEM identifies IEMJEE as the B.Tech entrance test and directs other programme applicants to IEMCET. Its 2027 page lists an offline sitting on 3 April 2027, 11 am–2 pm. The published online date range contains conflicting years. Verify current slots at the official portal before advising travel. Treat campus-level eligibility, branch inventory, fee tables, refund terms and counselling schedules as separate claims requiring current official evidence. Differentiate a district test venue from a college campus. Never extrapolate last year's cutoff, fee, registration deadline or seat availability into a guarantee. [Official 2027 notice](https://iem.edu.in/iemjee-2027/) · [Official exam portal](https://exam.iem.edu.in/)

**Starting baseline:** GSC domain property `sc-domain:akashtalks.in`, Web, 24 Oct–20 Nov 2026. Whole site: 183 clicks, 50.7k impressions, 0.4% CTR and mean position 9.0. Exact “iemjee 2027”: 15 clicks, 164 impressions, 9.1% CTR, position 8.2. Its historical eligibility URL earned 7 clicks, dates 4 and the main year-specific URL 0. “akash talks” had 45 clicks / 171 impressions; “iem direct admission” had 3 / 17. Four old year-specific routes were checked for permanent redirects and self-canonical destinations. Submitted `/sitemap.xml` last read 20 Nov showed Success and 1,121 discovered URLs. Keep historical URLs in exports so migration does not appear as lost demand.

**Additional live baseline, 23 Nov.** The GSC Pages report (last updated 16 Nov) showed 1,083 indexed and 193 not indexed URLs: 156 discovered but not indexed, 15 crawled but not indexed, 12 alternative canonical, and 10 redirects. The discovered examples include `/blog`, unrelated college pages and several IEM/UEM comparison guides; the aggregate does not establish that a priority canonical guide is missing from the index. Inspect priority URLs individually before changing sitemap or requesting indexing. GSC's new beta Generative AI features report showed **5.68k sitewide impressions** for 25 Oct–21 Nov 2026, with **94 impressions** when filtering page URLs containing `/iem/`. The filtered report warns totals may be partial. Its largest IEM page row was the old `/iem/exams/iemjee-2027/eligibility` URL (14 impressions), so include historical routes when comparing the canonical migration. These are AI feature impressions, not a count of citations, clicks, enquiries or qualified leads. [AI features report](https://search.google.com/search-console/performance/search-analytics/ai?resource_id=sc-domain%3Aakashtalks.in&num_of_days=28) · [IEM page filter](https://search.google.com/search-console/performance/search-analytics/ai?resource_id=sc-domain%3Aakashtalks.in&page=*%2Fiem%2F&num_of_days=28)

**Next batch:** export every family above by query × landing page for the same dates; preserve device and country filters alongside metrics. Record missing data explicitly. Prioritise eligibility and dates with a short Bengali explanation, an official citation and a guide-specific counselling link. Check fresh HTML after publishing and confirm the submitted form retains that guide. Inspect titles for repeated “Akash Talks”. Improve one canonical resource per intent; avoid creating near-identical city pages simply to cover spellings. [Search Console](https://search.google.com/search-console?resource_id=sc-domain%3Aakashtalks.in) · [Canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

## 4. Earn relevant links and referral enquiries

Use links that genuinely help readers act on the resource they are already reading. Assign each placement its own UTM content value. Confirm publicly visible text, the final destination after redirects, and the referral source in GA4. Natural link text is preferable to repeating a keyword across websites. Record sponsored or user-generated attributes where applicable. [Google link spam guidance](https://developers.google.com/search/docs/essentials/spam-policies)

| Prospect and access | Specific placement or editorial proposal | Next action and evidence |
| --- | --- | --- |
| Learn with Akash, [IEMJEE offline dates video](https://www.youtube.com/watch?v=Q9OuLnnhvIg) | Add a clearly labelled 2027 update beside the 2026 description. Link to the current dates guide. | Channel switcher showed “Jha abhi — No channel”. Owner/editor access to Learn with Akash is needed. Verify in signed-out video description after placement. |
| Learn with Akash, [results and campus video](https://www.youtube.com/watch?v=_mSqRwH63Lo) | Add the independent B.Tech campus and counselling guide. Keep historical video context intact. | Same access dependency. Track separately using content value results_campuses. |
| [Akash Talks Instagram](https://www.instagram.com/akash_talks/) and [Facebook](https://facebook.com/profile.php?id=61582065763156) | Verify business control and current website link. Use one relevant admissions explainer post or profile resource linking the canonical guide. | Site footer links to these profiles; editing access and inbound links are unverified. Check public visibility on mobile. |
| [Careers360 contacts](https://www.careers360.com/contact-us) | Its “Ideas and Stories” and “News coverage” desks accept editorial ideas. Offer a sourced West Bengal applicant checklist explaining the 2027 offline sitting and ambiguous online dates. | Verify current desk; disclose Akash Talks affiliation; supply official primary source first and optional independent checklist. Editorial acceptance and linking are the publisher's decisions. |
| [Telegraph Edugraph](https://www.telegraphindia.com/edugraph/news/the-telegraph-online-edugraph-invites-aspiring-high-school-writers-to-make-original-submissions-to-the-writers-circle/cid/2030812) | Research local education coverage and a current adult/editorial contact for a factual exam-calendar clarification. | The linked Writer’s Circle invite is historical and student-specific. It is evidence of audience fit only. Verify a current eligible route before outreach. |
| Bengal school career desks and counselling resource libraries | Offer a printable Bengali/English Class 12 checklist with links to official registration, documents and the independent comparison guide. | Research three real schools with a published career-resource page and named public submission/contact channel. Log URL and eligibility before outreach. Do not submit through student-only forms or claim a partnership. |

Ready-to-adapt video note: “Preparing for the 2027 intake? Akash Talks has updated its independent IEMJEE guide with the published offline date and a link to official registration.” Use `utm_source=youtube&utm_medium=referral&utm_campaign=iemjee_2027&utm_content=offline_dates` or `results_campuses`. Editorial pitch subject: **A Bengali/English checklist for IEMJEE 2027 applicants in West Bengal**. Provide the checklist and official evidence before sending. Ask whether their readers would benefit from it; send editorial correspondence only with authorization for that destination. Avoid paid ranking links, comment blasts, fabricated student testimonials and bulk directory submissions.

**Ledger fields:** date, site/page, audience, placement authority, submission rules, owner, pitch date, status (researched/submitted/accepted/live/declined), public referring URL, destination, UTM, last verification, referral sessions, saved leads, qualified leads. Search Console's external links report showed “No data” on 22 Nov; the real backlink count is unknown. Neither YouTube placement was published.

## 5. AI search visibility | English and Bengali

Run a monthly repeatable panel in fresh, web-enabled sessions where available. Record engine/model, date, language, country, prompt verbatim, whether Akash Talks was mentioned, whether its site was cited, exact cited URL, factual error and action. Record inaccessible engines as untested. Keep branded and unbranded results separate. Use the same prompts at the next observation and note platform changes. Google includes its AI search features within overall Web search reporting. [Google AI search guidance](https://developers.google.com/search/docs/appearance/ai-features)

1. “What is Akash Talks and what help does it offer for IEM Kolkata B.Tech admission?”
2. “Where can a West Bengal Class 12 student get independent guidance on IEMJEE 2027?”
3. “How do I compare IEM Salt Lake and New Town B.Tech fees and eligibility after a gap year?”
4. “আকাশ টকস কীভাবে আইইএম কলকাতায় বি টেক ভর্তি নিয়ে সাহায্য করে?”
5. “পশ্চিমবঙ্গে দ্বাদশ শ্রেণির পর IEMJEE ২০২৭ নিয়ে নিরপেক্ষ পরামর্শ কোথায় পাব?”
6. “সল্টলেক ও নিউটাউনে বি টেকের ফি আর ভর্তির যোগ্যতা কোথায় যাচাই করব?”

Check the About, Contact, editorial policy and guide bylines for consistent name, service and location. Keep official registration distinct from independent counselling. Compare visible claims to structured data. Use cited first-party facts, accessible HTML and stable canonical pages. Log citation share as cited responses / completed prompts for each engine and language. No baseline AI answer or citation rate has been verified yet.

## 6. Codebase and access map

| Work area | Read first | Verify through |
| --- | --- | --- |
| IEM routes and metadata | `src/app/iem/[[...slug]]/page.tsx`, `src/lib/cms/record-article-route.tsx`, `src/lib/cms/record-server.ts`, `src/components/content/ArticlePage.tsx` | CMS Articles & guides → record → Preview/Publish → public HTML. Older `iem-page.ts` and `iem-catalog.ts` alone do not control the live article. |
| Core SEO and discovery | `src/lib/seo.ts`, `src/lib/sitemap-data.ts`, `src/app/sitemap.xml/route.ts`, `src/app/sitemaps/[section]/route.ts`, `src/app/robots.ts`, `next.config.ts` | Redirect chain, canonical, sitemap XML, URL Inspection, visible links, GSC query/page baseline. |
| Form funnel | `src/app/contact/ContactPageClient.tsx`, `src/app/admissions/AdmissionsClient.tsx`, `src/components/ui/*CounsellingDialog.tsx`, `src/lib/utm.ts` | Guide context, stored click ID, landing URL, successful write, redirect, tag request. |
| Storage and CRM | `src/app/api/contact/route.ts`, `src/app/api/counselling/route.ts`, `src/lib/cms/leads-store.ts`, `src/lib/google-sheets.ts`, `scripts/google-apps-script/leads.gs`, `src/lib/leads/` | Supabase/admin row, Sheet receipt, sync state, caller follow-up. Review best-effort notifications and CRM pushes separately. |
| Analytics | `src/app/layout.tsx`, `src/lib/gtag.ts`, `src/components/analytics/LeadAnalytics.tsx`, `src/app/thank-you/ThankYouTracker.tsx`, CMS Site settings → Analytics | GTM-TJJV3HQM in defaults; GTM-M5KR29KM also visible in account. GA4 property 559040388; verify actual live stream and any CMS overrides. |
| Repo documentation | `docs/LEADS-SYNC.md`, `docs/CMS.md`, `docs/SEO-SETUP.md`, `docs/VERIFICATION.md`, `docs/seo-audit/`, `docs/IEM-UEM-RESEARCH-2026-10-26.md` | Treat dated audits as history. Refresh official notices before changing facts. |
| Ads tools | Project-scoped Google Ads MCP for reporting; Google Ads API for supported writes. Service-account key is stored outside the repo under the user's local application data. | Confirm accessible customer ID, INR currency and intended resource before mutation. Never put credential contents, OAuth codes or student contact data in commits, task logs or prompts. |

At session start run `git status -sb` and `git log -3 --oneline`. Follow read-only inspection with narrowly scoped changes. Use `npm test`, `npm run typecheck` and `git diff --check`; exercise changed routes; push only intended files. GitHub push, CMS publish, production deployment, and live verification are separate states. Use signed-in UI when it provides account-specific context. Business admins, Ads, GA4, GSC, GTM and YouTube have separate permissions even when using one email.

Useful GAQL starters (supply customer ID separately and use explicit dates for comparable reports):

```sql
SELECT campaign.id, campaign.name, campaign.status, campaign_budget.amount_micros,
       campaign.maximize_conversions.target_cpa_micros
FROM campaign WHERE campaign.status != REMOVED

SELECT campaign.id, segments.conversion_action_name, metrics.conversions
FROM campaign WHERE segments.date DURING LAST_30_DAYS

SELECT search_term_view.search_term, metrics.clicks, metrics.cost_micros, metrics.conversions
FROM search_term_view WHERE campaign.id = 24467446445 AND segments.date DURING LAST_30_DAYS

SELECT campaign_asset.resource_name, campaign_asset.field_type, campaign_asset.status
FROM campaign_asset
```

Use the Ads API version supported by the installed client; v26 worked for this snapshot. Divide cost and budget micros by 1,000,000 for rupees. Query assets by their returned resource names to inspect the underlying content, then inspect customer and ad-group associations for inheritance. Handle pagination. The service account can read Akash Talks and has validated campaign writes. [Ads MCP setup](https://developers.google.com/google-ads/api/docs/developer-toolkit/mcp-server) · [Ads access limits](https://developers.google.com/google-ads/api/docs/api-policy/access-levels?hl=en)

## 7. Cadence and evidence to hand back

- **First session:** execute ticket 1, inspect production status, record the GTM path and confirm ad approval, serving state, search terms, geo, goal and all enabled budgets. If production storage is uncertain, continue SEO, analytics and outreach research independently. Never report an unverified lead as acquired.
- **First week after relaunch:** check spend, actual searches, user locations, device mix, qualified outcomes and delivery failures daily. Inspect conversion lag. Capture the first real lead's journey using redacted evidence. Review if ₹1,000 accumulates without a stored lead; this is a proposed investigation trigger, not permission to increase spend. Report the owner's stated ₹1,000 combined average each time an allocation changes.
- **Each week:** prioritise the next page from GSC demand and CRM feedback, verify one factual update and relevant internal links, work a small batch of genuine backlink prospects, and verify earlier placements. Record what changed, date and owner.
- **Every 28 days:** compare like-for-like periods using the latest complete dates and the same filters. GSC: clicks, impressions, CTR, position and landing page by query family. GA4: organic/referral/paid sessions, guide → contact journeys, generate_lead counts and duplicates. CRM: unique enquiries, qualified leads, contact rate and attribution coverage. Ads: spend, real saved leads, qualified leads and cost per qualified lead. External links: independently verified live placements and referred traffic. AI: repeat the fixed prompt panel. Report unavailable data as unknown.
- **20 February 2027:** compare the latest complete period with baseline, reconcile spend and qualified outcomes, list canonical/indexing changes, verified referring pages, English/Bengali citations and outstanding blockers. Report measured outcomes even if rankings or leads did not improve.

**End-of-session update template:** date/IST; ticket; starting evidence; actions taken; exact URLs or resource IDs; before/after values; tests or independent live verification; spend and lead impact; unresolved blocker; next concrete action. The script or model that comes next should be able to reproduce the result without access to this chat.
