export type BranchKey = "cse" | "it" | "ece" | "ee" | "me";
export type FitAnswers = {
  interests: string[];
  preferredCampus: "salt-lake" | "new-town" | "either" | "unsure";
  priorities: string[];
  stage: "exploring" | "applied" | "offer";
};

export const branchProfiles: Record<BranchKey, { name: string; themes: string[]; questions: string[] }> = {
  cse: { name: "Computer Science & Engineering", themes: ["programming", "algorithms", "software systems"], questions: ["Which programming and project subjects are actually taught in this year's curriculum?", "What are the lab access and project options?", "Which campus and awarding institution appear on the offer?", "What is the full fee schedule and refund policy?"] },
  it: { name: "Information Technology", themes: ["software", "networks", "information systems"], questions: ["How does the current IT curriculum differ from CSE?", "Which labs, electives and projects are available?", "Which campus and awarding institution appear on the offer?", "What is the full fee schedule and refund policy?"] },
  ece: { name: "Electronics & Communication Engineering", themes: ["electronics", "communication", "embedded systems"], questions: ["How much time is spent on circuits, communications and embedded work?", "What equipment and lab sessions are available?", "Which campus and awarding institution appear on the offer?", "What is the full fee schedule and refund policy?"] },
  ee: { name: "Electrical Engineering", themes: ["electrical systems", "power", "control"], questions: ["How does the curriculum balance circuits, power and control topics?", "What lab facilities and project work are available?", "Which campus and awarding institution appear on the offer?", "What is the full fee schedule and refund policy?"] },
  me: { name: "Mechanical Engineering", themes: ["design", "machines", "manufacturing"], questions: ["What design, manufacturing and thermal subjects are covered?", "Which workshop, lab and project facilities can students use?", "Which campus and awarding institution appear on the offer?", "What is the full fee schedule and refund policy?"] },
};

export function recommendBranches(answers: FitAnswers): BranchKey[] {
  const map: Record<string, BranchKey[]> = {
    programming: ["cse", "it"], problem_solving: ["cse", "ee"], electronics: ["ece", "ee"], machines: ["me", "ee"], design: ["me", "ece"], computing: ["cse", "it"],
  };
  const scores = (Object.keys(branchProfiles) as BranchKey[]).map((key) => ({ key, score: answers.interests.reduce((n, interest) => n + (map[interest]?.includes(key) ? 1 : 0), 0) }));
  return scores.sort((a, b) => b.score - a.score || ["cse", "it", "ece", "ee", "me"].indexOf(a.key) - ["cse", "it", "ece", "ee", "me"].indexOf(b.key)).slice(0, 3).map(({ key }) => key);
}

export function readinessChecklist(answers: FitAnswers) {
  const items = ["Write down your subject strengths, interests and the kind of work you want to try.", "Compare the current official course curriculum and syllabus for your shortlisted branches.", "Confirm the exact teaching campus, programme name and degree-awarding institution in writing.", "Ask the admission office which entrance route and documents apply to your admission year and applicant category.", "Get a written, itemised fee schedule, payment deadlines, refund terms and scholarship conditions.", "Visit or request a live campus and lab tour; discuss commute or hostel needs with your family."];
  if (answers.stage === "offer") items.unshift("Before paying, verify the offer and every payment instruction using the institution's official contact details.");
  return items;
}

export function compareBranches(a: BranchKey, b: BranchKey) {
  return [a, b].map((key) => ({ key, ...branchProfiles[key] }));
}
