import { BudgetPlanner } from "@/components/content/BudgetPlanner";
import { InlineText } from "@/components/content/InlineText";
import { contentMetadata } from "@/lib/content";
import { getContent } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/seo";
import { LISTING_META, listingSeo } from "@/content/cms/page-seo";
import { seoOverrides } from "@/content/cms/p2a-helpers";
import type { BudgetToolContent } from "@/content/cms/budget-tool";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
    const content = await getContent<BudgetToolContent>("budget-tool");
    return { ...contentMetadata("/tools/admission-budget", LISTING_META.budgetTool.title, LISTING_META.budgetTool.description), ...buildMetadata(seoOverrides(content.seo, listingSeo(LISTING_META.budgetTool))) };
}
export default async function Page() {
    const content = await getContent<BudgetToolContent>("budget-tool");
    return <div className="reading-surface"><div className="reading-shell"><header className="reading-hero"><h1><InlineText text={content.title} /></h1><p className="reading-deck"><InlineText text={content.deck} /></p></header><BudgetPlanner labels={content} fees={content.fees} /><p className="reading-bottom-note"><InlineText text={content.bottomNote} /></p></div></div>;
}
