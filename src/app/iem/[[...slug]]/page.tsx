import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/content/ArticlePage";
import { articles, contentMetadata, findArticle } from "@/lib/content";

type Props = { params: Promise<{ slug?: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
    return articles.filter((a) => a.path === "/iem" || a.path.startsWith("/iem/")).map((a) => ({ slug: a.path === "/iem" ? [] : a.path.slice(5).split("/") }));
}
export async function generateMetadata({ params }: Props) {
    const { slug = [] } = await params;
    const item = findArticle(`/iem${slug.length ? `/${slug.join("/")}` : ""}`);
    return item ? contentMetadata(item.path, item.title, item.description, item) : { title: "Guide not found", robots: { index: false } };
}
export default async function Page({ params }: Props) {
    const { slug = [] } = await params;
    const item = findArticle(`/iem${slug.length ? `/${slug.join("/")}` : ""}`);
    if (!item) notFound();
    return <ArticlePage item={item} />;
}
