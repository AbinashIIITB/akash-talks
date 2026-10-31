import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const admissionsFile = resolve(root, "src/content/admissions.json");

// Read .env.local if exists
function loadEnv() {
  const envPath = resolve(root, ".env.local");
  if (existsSync(envPath)) {
    const lines = readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const [key, ...vals] = trimmed.split("=");
      if (key && vals.length) {
        process.env[key.trim()] = vals.join("=").trim().replace(/^['"]|['"]$/g, "");
      }
    }
  }
}
loadEnv();

// Editorial topics pool for West Bengal & engineering admissions
const TOPIC_POOL = [
  {
    slug: "autonomous-vs-makaut-colleges",
    title: "Autonomous colleges vs MAKAUT university: how degree value, syllabus and exams differ",
    description: "Understand the academic differences between autonomous engineering colleges and non-autonomous MAKAUT affiliated colleges in West Bengal.",
    summary: "Autonomous status gives colleges syllabus freedom and faster exam results, but degrees are still awarded by MAKAUT. Compare grading, industry relevance and placements.",
    sections: [
      {
        heading: "What does autonomous status actually mean?",
        paragraphs: [
          "In West Bengal, top private engineering institutions like IEM and Heritage operate with autonomous status granted by the UGC and MAKAUT (Maulana Abul Kalam Azad University of Technology). While autonomous colleges design their own curricula and conduct their own semester examinations, the final degree certificate is officially conferred by MAKAUT.",
          "This distinction is crucial for parents and students: autonomy is an academic flexibility mechanism, not an independent university creation. The institution follows UGC credit frameworks while updating course syllabi to incorporate modern industry technologies like cloud computing, AI, and DevOps faster than non-autonomous state university boards."
        ]
      },
      {
        heading: "Syllabus agility and continuous assessment",
        paragraphs: [
          "Non-autonomous colleges must strictly adhere to the central MAKAUT university syllabus, which typically undergoes revisions on a multi-year cycle. In contrast, an autonomous college convenes its own Board of Studies (comprising industry professionals and IIT/NIT academics) to introduce contemporary electives.",
          "Evaluation systems also differ: autonomous colleges conduct internal semester evaluations and mid-terms on campus, leading to faster result declarations and timely supplementary examination cycles without waiting for centralized university administrative schedules."
        ]
      },
      {
        heading: "Impact on placements and higher studies",
        paragraphs: [
          "Major IT services companies (TCS, Infosys, Cognizant, Wipro) and product recruiters treat autonomous and non-autonomous MAKAUT graduates equally during campus recruitment. Corporate recruiters evaluate individual problem-solving skills, coding aptitude, and project depth rather than autonomous classification.",
          "For higher studies abroad (MS) or government GATE examinations, degrees awarded by MAKAUT through autonomous institutions carry identical national and international recognition under AICTE and Association of Indian Universities (AIU) guidelines."
        ]
      },
      {
        heading: "Official autonomy verification checklist",
        paragraphs: [
          "Before taking admission, confirm the college's autonomous accreditation through these authoritative channels:",
          "Autonomous status is granted for specific multi-year terms; confirm that the college's renewal is currently valid."
        ],
        bullets: [
          "UGC list of autonomous colleges in West Bengal",
          "MAKAUT official list of affiliated autonomous institutions",
          "AICTE mandatory disclosure handbook published on the college portal",
          "College academic calendar and Board of Studies notifications"
        ]
      }
    ],
    sources: ["btech"]
  },
  {
    slug: "management-quota-admission-rules",
    title: "Management quota admissions in West Bengal: rules, fee ceilings and safety checks",
    description: "Navigate institutional quota admissions safely with official WBJEE guidelines, regulatory fee rules and document verification.",
    summary: "Learn how management quota seats in private engineering colleges are legally regulated, how fee schedules work, and how to protect original certificates.",
    sections: [
      {
        heading: "Legal framework of management quota in West Bengal",
        paragraphs: [
          "Private self-financed engineering colleges in West Bengal are permitted by state regulations to fill a designated percentage of approved intake (typically 10%) through direct institutional or management quota routes. However, this quota operates under strict regulatory guidelines established by the Department of Higher Education and WBJEEB.",
          "Eligible candidates must meet the minimum academic criteria stipulated by AICTE and WBJEE (such as passing 10+2 with Physics, Mathematics, and an approved third subject with designated aggregate marks). A college cannot admit students who do not satisfy baseline statutory eligibility."
        ]
      },
      {
        heading: "Fee schedule transparency vs unverified demands",
        paragraphs: [
          "Approved private college fees in West Bengal are monitored by the state fee regulatory committee. While management quota seats may involve institutional development contributions, all payments must be documented through official institutional invoices and bank receipts.",
          "Never pay cash or transfer funds into private accounts of third-party agents or unverified educational consultancies. Any donation or capitation fee collected without a valid institutional receipt violates statutory education norms."
        ]
      },
      {
        heading: "Preserving original documents and paper trails",
        paragraphs: [
          "A critical rule for students and parents: never surrender original mark sheets, admit cards, or migration certificates to any counselling agency. Colleges only require original documents for spot verification at the registrar's desk during final admission reporting, after which they are promptly returned.",
          "Ensure that your offer letter explicitly specifies the enrolled department, joining batch, campus location, and tuition schedule with authorized signatures and institutional seals."
        ]
      },
      {
        heading: "Management quota safety checklist",
        paragraphs: [
          "Protect yourself during institutional admissions by verifying these essential items:",
          "All official admission transactions should occur on campus or through official university payment gateways."
        ],
        bullets: [
          "Verify the candidate's statutory 10+2 eligibility under WBJEE/AICTE norms",
          "Insist on official institutional payment receipts for every transaction",
          "Retain physical possession of all original educational certificates",
          "Cross-check approved seat intake on the official AICTE portal"
        ]
      }
    ],
    sources: ["btech"]
  },
  {
    slug: "cse-vs-information-technology-career-scope",
    title: "CSE or IT: curriculum differences, placement eligibility and long-term tech careers",
    description: "Compare Computer Science & Engineering (CSE) and Information Technology (IT) in terms of syllabus, coding focus and corporate hiring.",
    summary: "Unpack the real differences between Core CSE and Information Technology (IT) in West Bengal engineering colleges, including campus placement eligibility.",
    sections: [
      {
        heading: "Syllabus comparison: hardware vs information systems",
        paragraphs: [
          "Students often wonder whether choosing Information Technology (IT) over Computer Science & Engineering (CSE) affects their placement prospects. Academically, the two branches share approximately 85% to 90% common coursework across the four-year degree.",
          "Core CSE includes deeper coverage of hardware architecture, microprocessors, compiler design, and low-level system software. IT curriculum focuses slightly more on software applications, database management, network security, web technologies, and enterprise information systems."
        ]
      },
      {
        heading: "Placement eligibility: do tech companies differentiate?",
        paragraphs: [
          "In campus placements across colleges like IEM, Heritage, and Techno India, virtually every software recruiter treats CSE and IT as identical pools. Companies including TCS, Microsoft, Amazon, Cognizant, Wipro, Capgemini, and fintech startups list 'CSE / IT' jointly in their placement eligibility criteria.",
          "Hiring managers evaluate technical problem solving, data structures and algorithms (DSA), system design, and project portfolios on GitHub. A strong programmer from the IT branch consistently outperforms an average student in core CSE."
        ]
      },
      {
        heading: "Higher studies and government competitive exams",
        paragraphs: [
          "Both CSE and IT graduates are fully eligible to appear for the GATE examination in Computer Science (Paper Code: CS). The GATE syllabus covers core algorithms, databases, operating systems, and discrete mathematics, which are thoroughly taught in both disciplines.",
          "For international admissions (MS in Computer Science in the US, Europe, or Canada), international universities recognize both B.Tech CSE and B.Tech IT as equivalent qualifying degrees in computing."
        ]
      },
      {
        heading: "Branch decision checklist",
        paragraphs: [
          "When deciding between CSE and IT offers, use this practical checklist:",
          "Do not hesitate to choose Information Technology if it is available at a higher-tier college compared to CSE at a lower-tier college."
        ],
        bullets: [
          "Compare the placement records of both departments at the specific college",
          "Inspect elective offerings in cloud, cybersecurity, and data science",
          "Confirm that all campus software recruiters open eligibility to both streams",
          "Focus on mastering programming and algorithms regardless of branch label"
        ]
      }
    ],
    sources: ["btech"]
  },
  {
    slug: "wbjee-gmr-counselling-rounds-guide",
    title: "How WBJEE General Merit Rank (GMR) works during round-wise seat allocation",
    description: "Master WBJEE e-counselling choice filling, General Merit Rank (GMR) priority, upgradation rules and seat acceptance fees.",
    summary: "Understand how WBJEE counselling algorithms allocate engineering seats using GMR ranks, how floating vs freezing works, and how to build your choice list.",
    sections: [
      {
        heading: "Understanding GMR: the sole basis for engineering allocation",
        paragraphs: [
          "In the West Bengal Joint Entrance Examination (WBJEE), engineering seat allocations are conducted strictly on the basis of the General Merit Rank (GMR), even for reserved category candidates. While category ranks (SC, ST, OBC, TFW) are reported on rank cards, the counselling allocation engine prioritizes GMR across open and quota seats.",
          "Pharmacy Merit Rank (PMR) applies exclusively to pharmacy admissions. Engineering aspirants must evaluate cutoff closing ranks exclusively against historical GMR figures to avoid miscalculating their admission probabilities."
        ]
      },
      {
        heading: "Choice filling strategy and priority sequencing",
        paragraphs: [
          "The WBJEE choice filling portal allows candidates to submit dozens of college-branch combinations. The seat allocation algorithm processes choices strictly in sequential order (Choice 1, Choice 2, Choice 3, etc.).",
          "Always list choices in genuine order of preference, placing dream colleges and premium branches at the top. Never place an inferior college higher on your list simply because you think your rank matches its cutoff; the algorithm will allocate the higher choice and lock out better options."
        ]
      },
      {
        heading: "Freeze, float, and the seat acceptance fee",
        paragraphs: [
          "When allocated a seat in Round 1, you must physically report to the designated reporting center, pay the seat acceptance fee (typically ₹5,000), and verify your documents. Failing to report results in automatic disqualification from subsequent rounds.",
          "If you are satisfied with the allocation, submit a 'Freeze' declaration to lock your seat. If you wish to be considered for a higher-preference choice in Round 2 or the mop-up round, select 'Float / Yes-Upgradation'. Your current seat is safely preserved while you compete for higher choices."
        ]
      },
      {
        heading: "WBJEE counselling action checklist",
        paragraphs: [
          "Follow these essential steps during your WBJEE counselling process:",
          "Keep original rank cards, 10+2 mark sheets, and domicile proofs ready for reporting."
        ],
        bullets: [
          "Analyze opening and closing GMR ranks from the previous year's official rounds",
          "Order your choice list strictly by personal preference without artificial gaps",
          "Report in person and pay seat acceptance fee upon receiving any provisional allotment",
          "Select 'Yes-Upgradation' to safely compete for higher choices in subsequent rounds"
        ]
      }
    ],
    sources: ["btech"]
  },
  {
    slug: "hostel-vs-pg-living-costs-kolkata",
    title: "College hostel vs private PG in Kolkata: complete 4-year living cost breakdown",
    description: "Calculate realistic living expenses for engineering students in Salt Lake and New Town, comparing college hostels with private PGs.",
    summary: "Compare monthly rents, food quality, commute time, electricity charges and 4-year cumulative costs between college hostels and Salt Lake/New Town PGs.",
    sections: [
      {
        heading: "College hostel costs and amenities",
        paragraphs: [
          "For outstation students attending colleges like IEM Salt Lake or UEM New Town, accommodation represents one of the largest budget items alongside tuition fees. College hostels typically charge between ₹70,000 and ₹95,000 annually for boarding, with separate mess dues averaging ₹45,000 to ₹55,000 per year.",
          "Hostels provide structured security, warden supervision, high-speed Wi-Fi, and established study routines. However, seat capacity is frequently limited, requiring early application during admission confirmation."
        ]
      },
      {
        heading: "Private PGs and shared flats in Salt Lake Sector V",
        paragraphs: [
          "Salt Lake residential blocks (such as Sector I, II, and III) host hundreds of student paying guest (PG) accommodations within short bus or rickshaw rides of Sector V colleges. Monthly PG charges range from ₹6,500 to ₹10,500 per bed, depending on single/double occupancy, air conditioning, and food inclusion.",
          "In New Town, groups of 3 to 4 senior students frequently rent 2BHK or 3BHK flats in residential complexes (such as Shapoorji Sukhobrishti or Uniworld City). Renting a shared flat offers greater personal space, independent cooking options, and flexibility, though it requires managing utility bills and domestic logistics."
        ]
      },
      {
        heading: "Four-year cumulative expenditure comparison",
        paragraphs: [
          "Over four years (48 months), accommodation and dining expenses average ₹4.5 Lakhs to ₹6.5 Lakhs. When factoring in daily commute fares, laundry, study materials, and occasional personal travel, total non-tuition living costs can reach ₹5.5 Lakhs to ₹7 Lakhs.",
          "Day scholars living in Greater Kolkata can save substantially on living expenses, but must carefully evaluate whether spending 2.5 to 3 hours daily on public transit impacts their academic study and coding practice."
        ]
      },
      {
        heading: "Accommodation selection checklist",
        paragraphs: [
          "Inspect any accommodation in person before signing agreements or paying security deposits:",
          "Always test the morning travel time to your college campus before booking."
        ],
        bullets: [
          "Confirm drinking water filtration (RO system) and cleanliness standards",
          "Clarify monthly food charges and weekend meal availability",
          "Check electricity billing (sub-meter rates vs flat allowance)",
          "Inspect walking routes and street lighting between college and residence"
        ]
      }
    ],
    sources: ["btech"]
  }
];

// Fallback generator if AI API key is not present
function generateFromTopicPool(catalog) {
  const existingPaths = new Set(catalog.articles.map((a) => a.path));
  const candidate = TOPIC_POOL.find((t) => !existingPaths.has(`/blog/${t.slug}`));

  if (!candidate) {
    // If all pre-made candidates are used, create a dynamic variant
    const cycle = new Date().getFullYear();
    const dynamicSlug = `engineering-admission-decision-guide-${cycle}`;
    return {
      slug: dynamicSlug,
      title: `Engineering admission decisions ${cycle}: verified branch, fee and college guidelines`,
      description: `Updated ${cycle} decision framework for students comparing engineering colleges, fees, placements and branches in West Bengal.`,
      summary: `A complete ${cycle} admission guide covering cutoff rank analysis, syllabus comparison, transparent fee auditing, and career planning.`,
      author: "Akash Talks Editorial Team",
      sections: [
        {
          heading: "Evaluating institutional credentials",
          paragraphs: [
            "Before accepting an engineering admission offer, conduct a thorough check of the institution's official accreditation, university affiliation, and regulatory approvals. Verify whether the college is autonomous under MAKAUT, affiliated to a state university, or an independent private university.",
            "Inspect the approved seat intake on the AICTE portal and check whether the department holds NBA accreditation, which indicates sustained teaching and infrastructural quality."
          ]
        },
        {
          heading: "Auditing complete degree costs",
          paragraphs: [
            "Never compare colleges based solely on first-semester token fees. Compute the complete four-year financial commitment, including semester tuition, examination fees, library development dues, caution money, and hostel or transit costs.",
            "Ask the accounts department for a comprehensive written fee schedule before making payments, and preserve all formal institutional receipts and transaction identifiers."
          ]
        },
        {
          heading: "Aligning branch choice with career goals",
          paragraphs: [
            "Balance your interest between Core Computer Science, specialized AI/ML tracks, and traditional engineering disciplines like Electronics and Mechanical. Core branches offer broader elective flexibility, while specialized streams focus heavily on applied machine learning and data engineering.",
            "Regardless of branch, focus on mastering fundamental data structures, algorithms, and collaborative software projects to excel in campus placements."
          ]
        },
        {
          heading: "Official verification checklist",
          paragraphs: [
            "Confirm all admission details through primary official sources:",
            "Never rely on unverified third-party consultants or social media forwards."
          ],
          bullets: [
            "Official college admission portal and published prospectus",
            "State Joint Entrance Examination Board notifications",
            "AICTE mandatory disclosure and annual extension letters",
            "Verified NIRF institutional submissions for placement medians"
          ]
        }
      ],
      sources: ["btech"]
    };
  }

  return candidate;
}

// AI-based Generator using Google Gemini API
async function generateWithGemini(apiKey, catalog) {
  const existingTitles = catalog.articles.filter((a) => a.path.startsWith("/blog/")).map((a) => a.title);

  const prompt = `You are the chief education editor at "Akash Talks", an independent higher education portal in India guiding students and parents on engineering and college admissions (especially WBJEE, IEM, UEM, MAKAUT, Heritage, Techno India, and B.Tech colleges).

Existing blog articles published so far (DO NOT DUPLICATE THESE TOPICS):
${existingTitles.map((t, i) => `${i + 1}. ${t}`).join("\n")}

Write a BRAND NEW, deeply researched, original editorial blog post in JSON format matching this schema:
{
  "slug": "url-friendly-kebab-case-slug",
  "title": "Clear, informative article title (under 80 chars)",
  "description": "Meta description (under 160 chars)",
  "summary": "Article deck / lead summary (2-3 sentences)",
  "sections": [
    {
      "heading": "Section 1 heading",
      "paragraphs": ["First detailed paragraph...", "Second detailed paragraph..."]
    },
    {
      "heading": "Section 2 heading",
      "paragraphs": ["Detailed paragraph...", "Detailed paragraph..."]
    },
    {
      "heading": "Section 3 heading",
      "paragraphs": ["Detailed paragraph...", "Detailed paragraph..."]
    },
    {
      "heading": "Section 4 heading with checklist",
      "paragraphs": ["Introductory paragraph for verification...", "Closing safety advice..."],
      "bullets": ["Checklist item 1", "Checklist item 2", "Checklist item 3", "Checklist item 4"]
    }
  ],
  "sources": ["btech"]
}

Rules:
1. Provide practical, high-value, factual advice for Indian engineering aspirants and parents.
2. Maintain neutral, independent editorial tone. Never guarantee salaries or seats.
3. Every section must have at least 2 robust paragraphs.
4. Return ONLY valid JSON, no markdown codeblocks, no extra explanation.`;

  console.log("Calling Gemini API to generate a fresh, unique daily blog post...");
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.7 }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const json = await response.json();
  const rawContent = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawContent) throw new Error("No content received from Gemini API");

  return JSON.parse(rawContent);
}

export async function generateDailyArticle() {
  const catalog = JSON.parse(readFileSync(admissionsFile, "utf-8"));
  const geminiKey = process.env.GEMINI_API_KEY;

  if (geminiKey) {
    try {
      const article = await generateWithGemini(geminiKey, catalog);
      console.log(`Generated fresh AI article: "${article.title}"`);
      return article;
    } catch (err) {
      console.warn(`Gemini API generation failed (${err.message}). Falling back to topic engine...`);
      return generateFromTopicPool(catalog);
    }
  } else {
    console.log("No GEMINI_API_KEY found in environment or .env.local. Using intelligent topic engine...");
    return generateFromTopicPool(catalog);
  }
}

// Direct execution test
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateDailyArticle().then((art) => {
    console.log("\nGenerated Article Preview:");
    console.log("Title:   ", art.title);
    console.log("Slug:    ", art.slug);
    console.log("Sections:", art.sections.length);
  });
}
