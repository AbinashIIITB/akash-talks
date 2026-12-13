# Akash Talks content engine • 13 December 2026

Aim for positions 1–2 on relevant IEM searches and measure confirmed admissions from organic visits. Count qualified enquiries separately while admissions mature.

## 1. Restore reliable publishing

GitHub Actions run 49047644019 at 06:18 IST returned HTTP 200, zero published, zero held, zero failed and an empty queue. At master 8f9afc6 the admin route calls planCluster. The scheduled publisher only claims existing topics. The last four scheduled runs were about 15–16 hours apart despite a 30-minute schedule. The cause of the timing gaps is unverified.

- Inspect Lightsail timers and logs for another scheduler first. Choose one primary hourly timer on the existing host, with a manual GitHub fallback. Verify three consecutive runs and a successful public page fetch. Keep the admin switch and daily cap. Use a database lease across manual and scheduled runs.
- Before loading full articles, check for eligible work. Below three ready tasks, replenish up to seven from approved briefs once daily. Distinguish empty, locked, delayed retry, disabled, exhausted quota and daily cap. Never regenerate rejected briefs in a loop.
- Show last attempt, next run, ready count, last live URL, held reasons and provider errors in admin. Alert once after two missed runs or 24 hours without progress when work is due. Test disabled state, empty queue, concurrent runs, quota exhaustion and rollback.

## 2. Decide what deserves a page

Weekly, compare the last two complete 28-day Search Console windows for India by query, URL and device. Start with high-impression positions 3–15 and low CTR relative to similar positions. Review West Bengal engagement and qualified enquiries separately in GA4 and CRM. Import a CSV if API access fails. Never send lead details to the writer.

| Search intent | Destination | First improvement |
|---|---|---|
| IEM Kolkata, IEM admission | /iem | Course selector and next steps by qualification |
| IEMJEE 2027, application and dates | /iem/exams/iemjee | Dated official notice tracker and application checklist |
| Direct IEM admission, eligibility | /guides/iem-exam-counselling | Decision tree for students with and without an exam result, plus questions to verify with admissions |
| IEM fees, hostel and total cost | Existing budget calculator | Show assumptions and separate tuition from living costs |
| IEM Kolkata ranking | Audit existing ranking coverage first | Compare dated source, category and institution identity, leave unverified values blank |

Map each brief to refresh, new page or skip. Include existing code pages as well as CMS records. Route code changes to a reviewable patch. Keep CMS revisions reversible. Group spelling variants together. Replace ASCII-only tokenization with Unicode-aware comparison and test Bengali equivalents. Only make a separate Bengali page when it provides a complete localized answer.

## 3. Make the writing useful within existing quotas

Start with one reviewed improvement a day for seven days. Use deterministic templates for facts, dates, tables and links. Cache official source extracts by hash. Give the existing Gemini integration only the relevant evidence and a short brief. Enforce a free-only provider configuration before enabling automatic calls. On quota exhaustion use approved templates or hold. No paid fallback.

Each page starts with a direct answer, a real student scenario, one useful interactive step and a relevant counselling option. Example question — “I’m in Class 12 and my results aren’t out. What can I prepare today?” Provide a checklist with separate confirmed and pending requirements. Identify Akash Talks as independent. Never promise a seat.

Hold unsupported dates, fees, cutoffs, rankings, eligibility or admission routes for review. Require source URL, applicable year and date checked. Block duplicate intent, broken links and canonical conflicts. Verify published HTML, sitemap membership, mobile CTA and lead attribution. Restore prior revision if checks fail.

## 4. Measure and scale

Record baseline and change date per URL. Check indexing and errors after seven days, compare clicks, CTR, position, qualified leads and confirmed admissions after 28, 56 and 90 days. Inspect competing URLs before adding more pages. Expand only when evidence supports distinct demand and quality checks pass. Track model calls, bytes read and runtime. Cache article fingerprints by revision instead of rebuilding the entire corpus on idle runs.

## First release and verification

- Run `node scripts/iem-search-opportunities.mjs Queries.csv --previous previous-Queries.csv` on local Search Console exports filtered to India. Use matching windows. Report priorities are heuristics. Check the actual ranking URL before assigning any work. The report does not write into the CMS.
- Test /tools/iemjee-study-planner and its links from the IEMJEE guide. Check the hours total and printable schedule on mobile and desktop.
- Keep one GitHub scheduler during this pilot. Observe timestamps before switching to a host timer. A shifted schedule is no guarantee of delivery.
- Automatic refill defaults off. Verify the existing Gemini project is free-only first. Set CONTENT_AUTO_REFILL=true on the server to allow the scheduled job to seed six curated briefs when the enabled queue empties. The regular writer still uses Gemini. Check Held for review in admin. Edit and verify facts before approval. Existing regular queued articles retain their prior publishing policy.
- The six briefs are a finite pilot. Once consumed, add distinct reviewed topics. Disable refill by removing the flag. To stop previously queued work use the engine switch. Live GSC ingestion, a source change tracker and automatic refresh proposals are later milestones.
