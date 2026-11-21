import { articleRouteMetadata, renderArticleRoute, sectionPaths } from "@/lib/cms/record-article-route";
type Props = { params: Promise<{ slug: string }> };
// Records added in the admin render on demand; ids that exist nowhere still return 404.
export const dynamic = 'force-dynamic';
export const dynamicParams = true;
export async function generateStaticParams() { return (await sectionPaths("/blog/")).map((path) => ({ slug: path.split("/")[2] })); }
export async function generateMetadata({ params }: Props) {
 const { slug } = await params;
 return articleRouteMetadata(`/blog/${slug}`);
}
export default async function Page({ params }: Props) {
 const { slug } = await params;
 return renderArticleRoute(`/blog/${slug}`);
}
