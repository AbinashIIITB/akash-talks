"use client";
import { useState } from "react";
import { calculateBudget, programmeFees } from "@/lib/budget";
import { budgetLabelDefaults, type BudgetLabels } from "@/content/cms/budget-tool.defaults";
import { useCounsellingDialog } from "@/components/providers/CounsellingDialogProvider";
import { iemFeesGuidePath } from "@/lib/guide-enquiry";
const rupees = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
export function BudgetPlannerEnquiry() {
 const { openDialog } = useCounsellingDialog();
 return (
  <section id="fees-enquiry" className="mt-8 rounded-xl border border-slate-200 p-5">
   <h2>Get help reviewing your IEM B.Tech budget</h2>
   <p>Once you have an estimate, request a callback about tuition, extra costs, or the next step in applying.</p>
   <button type="button" className="reading-button mt-3" onClick={() => openDialog(iemFeesGuidePath)}>
    Request a B.Tech counselling callback
   </button>
  </section>
 );
}
export function BudgetPlanner({ labels = budgetLabelDefaults, fees }: { labels?: BudgetLabels; fees?: { name: string; total: number; years: number }[] }) {
 const list = fees && fees.length ? fees.map((f) => ({ name: f.name, total: Number(f.total) || 0, years: Number(f.years) || 0 })) : programmeFees;
 const [programme, setProgramme] = useState(0);
 const [writtenTuition, setWrittenTuition] = useState("");
 const [monthly, setMonthly] = useState(0);
 const [extra, setExtra] = useState(0);
 const [deposit, setDeposit] = useState(0);
 const selected = list[programme] ?? list[0];
 const numeric = (value: string) => Math.min(10000000, Math.max(0, Number(value) || 0));
 const tuition = writtenTuition === "" ? selected.total : numeric(writtenTuition);
 const result = calculateBudget(tuition, selected.years, monthly, extra, deposit);
 return <div className="budget-grid"><div className="space-y-6"><label htmlFor="programme">{labels.programmeLabel}<select id="programme" value={programme} onChange={(e) => setProgramme(Number(e.target.value))}>{list.map((p, i) => <option value={i} key={i}>{labels.programmeOption.replace("{name}", p.name).replace("{years}", String(p.years))}</option>)}</select><small>{labels.programmeHelp}</small></label><label htmlFor="written-tuition">Total tuition from your written offer (₹)<input id="written-tuition" type="number" min="0" max="10000000" value={writtenTuition} onChange={(e) => setWrittenTuition(e.target.value)} /><small>Optional. Leave blank to use the published programme reference. Include all semesters.</small></label><label htmlFor="monthly">{labels.monthlyLabel}<input id="monthly" type="number" min="0" max="10000000" value={monthly} onChange={(e) => setMonthly(numeric(e.target.value))} /><small>{labels.monthlyHelp}</small></label><label htmlFor="extra">{labels.extraLabel}<input id="extra" type="number" min="0" max="10000000" value={extra} onChange={(e) => setExtra(numeric(e.target.value))} /><small>{labels.extraHelp}</small></label><label htmlFor="deposit">{labels.depositLabel}<input id="deposit" type="number" min="0" max="10000000" value={deposit} onChange={(e) => setDeposit(numeric(e.target.value))} /><small>{labels.depositHelp}</small></label><button className="reading-button" onClick={() => { setProgramme(0); setWrittenTuition(""); setMonthly(0); setExtra(0); setDeposit(0); }}>{labels.resetLabel}</button></div><div className="budget-total" aria-live="polite" aria-atomic="true"><h2>{labels.totalHeading}</h2><output>{rupees(result.cashNeeded)}</output><dl><div><dt>{writtenTuition === "" ? labels.feeRefLabel : "Tuition from your offer"}</dt><dd>{rupees(tuition)}</dd></div><div><dt>{labels.livingLabel.replace("{months}", String(selected.years * 12))}</dt><dd>{rupees(result.living)}</dd></div><div><dt>{labels.otherLabel}</dt><dd>{rupees(result.other)}</dd></div><div><dt>{labels.depositsLabel}</dt><dd>{rupees(result.deposit)}</dd></div><div><dt>{labels.costLabel}</dt><dd>{rupees(result.cost)}</dd></div></dl><p>{labels.disclaimer}</p></div></div>;
}
