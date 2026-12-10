import Link from "next/link";
import { BudgetPlanner, BudgetPlannerEnquiry } from "@/components/content/BudgetPlanner";
import { InlineText } from "@/components/content/InlineText";
import { contentMetadata } from "@/lib/content";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LISTING_META, listingSeo } from "@/content/cms/page-seo";
import { seoOverrides } from "@/content/cms/p2a-helpers";
import type { BudgetToolContent } from "@/content/cms/budget-tool";

export const dynamic = 'force-static';
export const revalidate = 3600;

export async function generateMetadata() {
    const content = await getContent<BudgetToolContent>("budget-tool");
    return { ...contentMetadata("/tools/admission-budget", LISTING_META.budgetTool.title, LISTING_META.budgetTool.description), ...buildMetadata(seoOverrides(content.seo, listingSeo(LISTING_META.budgetTool))) };
}
export default async function Page() {
    const content = await getContent<BudgetToolContent>("budget-tool");
    return (
        <div className="reading-surface">
            <div className="reading-shell">
                <header className="reading-hero">
                    <h1><InlineText text={content.title} /></h1>
                    <p className="reading-deck"><InlineText text={content.deck} /></p>
                </header>
                <div id="budget-calculator" className="scroll-mt-24">
                    <BudgetPlanner labels={content} fees={content.fees} />
                </div>
                <BudgetPlannerEnquiry />
                <p className="reading-bottom-note"><InlineText text={content.bottomNote} /></p>
                <div className="reading-article">
                    <section id="fee-letter-checklist">
                        <h2>IEM Salt Lake and UEM Kolkata B.Tech fee checklist</h2>
                        <p>Use one copy of the checklist for each offer. Get the current fee schedule in writing for the branch, teaching campus and intake named on your offer.</p>
                        <ol>
                            <li>Record the amounts due for all eight semesters. Check which payments are due before classes begin.</li>
                            <li>Ask how much of the booking payment is credited toward tuition. Count any credited amount only once.</li>
                            <li>Compare hostel and mess fees with your actual commute costs. Use the teaching campus address when working out travel.</li>
                            <li>List compulsory charges separately and record which deposits are refundable, along with the cancellation deadlines and refund terms.</li>
                        </ol>
                        <p>
                            Review the <Link href="/iem/salt-lake/fees">IEM Salt Lake fee guide</Link>,{" "}
                            <Link href="/uem/kolkata/fees">UEM Kolkata fee guide</Link>, and{" "}
                            <Link href="/iem/exams/iemjee">IEMJEE B.Tech entrance guide</Link>.
                        </p>
                    </section>
                    <section id="bengali-fee-checklist" lang="bn">
                        <h2>বাংলায় চার বছরের বি.টেক খরচের তালিকা</h2>
                        <ol>
                            <li>শাখা, ক্যাম্পাস ও শিক্ষাবর্ষ মিলিয়ে আটটি সেমেস্টারের ফি লিখিতভাবে জেনে নিন।</li>
                            <li>বুকিংয়ের কত টাকা টিউশন ফিতে ধরা হবে জেনে নিন। একই টাকা দুবার হিসাব করবেন না।</li>
                            <li>হোস্টেল, খাবার ও যাতায়াতের খরচ আলাদা করে লিখুন।</li>
                            <li>কোন জমা ফেরত পাওয়া যাবে এবং ভর্তি বাতিলের সময়সীমা কী, তা লিখিত শর্তে দেখুন।</li>
                        </ol>
                    </section>
                </div>
            </div>
        </div>
    );
}
