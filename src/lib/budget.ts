export const programmeFees = [
 { name: "B.Tech", total: 945000, years: 4 },
 { name: "BBA / BCA", total: 490000, years: 4 },
 { name: "BBA LLB", total: 510000, years: 5 },
 { name: "BHM", total: 410000, years: 4 },
 { name: "MCA", total: 300000, years: 2 },
 { name: "MBA", total: 700000, years: 2 },
 { name: "M.Tech", total: 302000, years: 2 },
];
export function calculateBudget(tuition: number, years: number, monthly: number, annualExtra: number, refundableDeposit: number) {
 const safe = (n: number) => Number.isFinite(n) ? Math.max(0, n) : 0;
 const living = safe(monthly) * safe(years) * 12;
 const other = safe(annualExtra) * safe(years);
 const deposit = safe(refundableDeposit);
 const cost = safe(tuition) + living + other;
 return { living, other, deposit, cost, cashNeeded: cost + deposit };
}
