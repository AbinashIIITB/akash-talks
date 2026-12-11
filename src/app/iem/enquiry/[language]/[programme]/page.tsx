import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IemProgrammeEnquiryForm } from "@/components/ui/IemProgrammeEnquiryForm";

const programmes = {
    btech: {
        name: "B.Tech",
        en: "Ask about IEMJEE 2027, the application steps and what to check before choosing a branch.",
        bn: "IEMJEE ২০২৭, আবেদনের ধাপ ও শাখা বেছে নেওয়ার আগে কী যাচাই করবেন, তা নিয়ে প্রশ্ন করুন।",
        official: "https://iem.edu.in/iemjee-2027/",
    },
    bba: {
        name: "BBA",
        en: "Ask about IEMCET 2027, Class 12 eligibility and the steps for applying to BBA.",
        bn: "IEMCET ২০২৭, দ্বাদশ শ্রেণির যোগ্যতা ও BBA-তে আবেদনের ধাপ নিয়ে প্রশ্ন করুন।",
        official: "https://exam.iem.edu.in/",
    },
    bca: {
        name: "BCA",
        en: "Ask about IEMCET 2027 and which Class 12 subjects IEM lists for BCA. Confirm the current route for your campus.",
        bn: "IEMCET ২০২৭ ও BCA-র জন্য দ্বাদশ শ্রেণিতে কোন বিষয়গুলি দরকার, তা নিয়ে প্রশ্ন করুন। নিজের ক্যাম্পাসের বর্তমান নিয়ম যাচাই করুন।",
        official: "https://exam.iem.edu.in/",
    },
    mba: {
        name: "MBA",
        en: "Ask about IEM's 2027–29 MBA intake. Confirm the accepted entrance scores, academic requirements and selection steps for your programme.",
        bn: "IEM-এর ২০২৭–২৯ MBA ব্যাচ নিয়ে প্রশ্ন করুন। আপনার কোর্সে কোন প্রবেশিকা, শিক্ষাগত যোগ্যতা ও বাছাইয়ের ধাপ প্রযোজ্য, তা যাচাই করুন।",
        official: "https://mba.iem.edu.in/apply/",
    },
} as const;

const copy = {
    en: {
        title: (name: string) => `IEM Kolkata ${name} Admission Help`,
        role: "Akash Talks provides independent counselling. IEM handles official applications and admission decisions.",
        switchLabel: "বাংলায় পড়ুন",
        topics: [
            ["campus", "Campus and programme", "Check the teaching campus, degree-awarding institution and programme on your offer. Salt Lake and New Town are separate campus listings."],
            ["fees", "Fees and budget", "Request a written fee schedule for your programme and intake. Include booking, hostel and other charges when planning your budget."],
        ],
        calculator: "Open the admission budget calculator",
        official: "Check official IEM information",
    },
    bn: {
        title: (name: string) => `কলকাতার IEM-এ ${name} ভর্তি নিয়ে সাহায্য`,
        role: "Akash Talks স্বাধীনভাবে পরামর্শ দেয়। অফিসিয়াল আবেদন ও ভর্তির সিদ্ধান্ত IEM-এর হাতে।",
        switchLabel: "Read in English",
        topics: [
            ["campus", "ক্যাম্পাস ও কোর্স", "অফার লেটারে ক্যাম্পাস, কোর্স ও কোন প্রতিষ্ঠান ডিগ্রি দেবে, তা মিলিয়ে নিন। সল্টলেক ও নিউ টাউনের ক্যাম্পাস আলাদা করে তালিকাভুক্ত।"],
            ["fees", "ফি ও বাজেট", "পছন্দের কোর্স ও শিক্ষাবর্ষের লিখিত ফি তালিকা চেয়ে নিন। বাজেট করার সময় বুকিং, হোস্টেল ও অন্যান্য খরচ ধরুন।"],
        ],
        calculator: "ভর্তির বাজেট হিসাব করুন",
        official: "IEM-এর অফিসিয়াল তথ্য দেখুন",
    },
} as const;

type Props = { params: Promise<{ language: string; programme: string }> };

async function getPage(params: Props["params"]): Promise<{
    language: keyof typeof copy;
    programme: string;
    details: (typeof programmes)[keyof typeof programmes];
}> {
    const { language, programme } = await params;
    if (language !== "en" && language !== "bn") notFound();
    if (!Object.hasOwn(programmes, programme)) notFound();
    return { language, programme, details: programmes[programme as keyof typeof programmes] };
}

export function generateStaticParams() {
    return ["en", "bn"].flatMap(language =>
        Object.keys(programmes).map(programme => ({ language, programme })),
    );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { language, details } = await getPage(params);
    return {
        title: copy[language].title(details.name),
        description: details[language],
        robots: { index: false, follow: true },
    };
}

export default async function Page({ params }: Props) {
    const { language, programme, details } = await getPage(params);
    const content = copy[language];
    const otherLanguage = language === "en" ? "bn" : "en";

    return (
        <article lang={language} className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
            <div className="grid gap-6 md:grid-cols-2">
                <header className="space-y-4">
                    <a href={`/iem/enquiry/${otherLanguage}/${programme}`} lang={otherLanguage} className="text-sm font-semibold underline">
                        {content.switchLabel}
                    </a>
                    <h1 className="text-3xl font-bold sm:text-4xl">{content.title(details.name)}</h1>
                    <p id="eligibility" className="scroll-mt-24">{details[language]}</p>
                    <p className="text-sm text-muted-foreground">{content.role}</p>
                </header>
                <IemProgrammeEnquiryForm language={language} programme={details.name} />
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
                {content.topics.map(([id, title, body]) => (
                    <section key={id} id={id} className="scroll-mt-24 space-y-2 rounded-xl border p-4">
                        <h2 className="font-semibold">{title}</h2>
                        <p className="text-sm text-muted-foreground">{body}</p>
                        {id === "fees" && (
                            <a href="/tools/admission-budget" className="text-sm font-semibold underline">{content.calculator}</a>
                        )}
                    </section>
                ))}
            </div>
            <a href={details.official} className="mt-6 inline-block text-sm underline">{content.official}</a>
        </article>
    );
}
