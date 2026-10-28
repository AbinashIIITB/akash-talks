import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/content/ArticlePage";
import { articles, contentMetadata, findArticle } from "@/lib/content";

type Props = { params: Promise<{ slug?: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
    return articles.filter((a) => a.path === "/uem" || a.path.startsWith("/uem/")).map((a) => ({ slug: a.path === "/uem" ? [] : a.path.slice(5).split("/") }));
}
export async function generateMetadata({ params }: Props) {
    const { slug = [] } = await params;
    const item = findArticle(`/uem${slug.length ? `/${slug.join("/")}` : ""}`);
    return item ? contentMetadata(item.path, item.title, item.description, item) : { title: "Guide not found", robots: { index: false } };
}
export default async function Page({ params }: Props) {
    const { slug = [] } = await params;
    const item = findArticle(`/uem${slug.length ? `/${slug.join("/")}` : ""}`);
    if (!item) notFound();
    return <ArticlePage item={item} />;
}
