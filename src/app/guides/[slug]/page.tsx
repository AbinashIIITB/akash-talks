import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/content/ArticlePage";
import { articles, contentMetadata, findArticle } from "@/lib/content";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return articles.filter((a) => a.path.startsWith("/guides/")).map((a) => ({ slug: a.path.split("/")[2] })); }
export async function generateMetadata({ params }: Props) {
 const { slug } = await params; const item = findArticle(`/guides/${slug}`);
 return item ? contentMetadata(item.path, item.title, item.description, item) : { title: "Guide not found", robots: { index: false } };
}
export default async function Page({ params }: Props) {
 const { slug } = await params; const item = findArticle(`/guides/${slug}`);
 if (!item) notFound(); return <ArticlePage item={item} />;
}
