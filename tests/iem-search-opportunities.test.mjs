import test from "node:test";
import assert from "node:assert/strict";
import { analyzeSearchOpportunities, parseCsv } from "../scripts/iem-search-opportunities.mjs";

test("parses quoted standard Search Console CSV, commas, and BOM", () => {
  assert.deepEqual(parseCsv('\uFEFFQuery,Clicks,Impressions,CTR,Position\r\n"IEM Kolkata fees, 4 years",2,200,1%,7\r\n'), [
    { Query: "IEM Kolkata fees, 4 years", Clicks: "2", Impressions: "200", CTR: "1%", Position: "7" },
  ]);
});

test("routes priority queries to canonical existing pages and filters unrelated/low volume", () => {
  const csv = "Top queries,Clicks,Impressions,CTR,Position\nIEM Kolkata fees,0,300,0.01,6\nIEM direct admission,2,200,0.02,8\nIEMJEE 2027,1,180,0.01,9\nIEM ranking,0,160,0.01,10\nবাংলায় IEM ভর্তি,0,90,0.01,12\nfootball scores,0,1000,0,4\nIEM fee,0,3,0,7";
  const rows = analyzeSearchOpportunities(csv);
  assert.equal(rows.length, 5);
  assert.deepEqual(rows.map((r) => r.recommendedPage), [
    "/iem/salt-lake/fees", "/guides/iem-exam-counselling", "/iem/exams/iemjee", "/iem", "/iem",
  ]);
  assert.ok(rows.every((r) => r.priority === "high"));
  assert.equal(rows[3].action, "review new intent");
  assert.equal(rows.at(-1).action, "review new intent");
});

test("uses prior-window values by query and flags opportunity only at positions 3 to 15", () => {
  const current = "Query,Clicks,Impressions,CTR,Position\nIEM admission,5,200,0.02,7\nIEM fees,3,100,0.03,2";
  const previous = "Query,Clicks,Impressions,CTR,Position\nIEM admission,2,100,0.01,9";
  const rows = analyzeSearchOpportunities(current, { previousCsv: previous });
  assert.equal(rows[0].priority, "high");
  assert.deepEqual(rows[0].previous, { clicks: 2, impressions: 100, ctr: 0.01, position: 9 });
  assert.equal(rows[1].priority, "monitor");
  assert.equal(rows[1].previous, null);
});
