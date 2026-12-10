import { articleRouteMetadata, renderArticleRoute } from "@/lib/cms/record-article-route";
type Props = { params: Promise<{ slug: string }> };
// Records added in the admin render on demand; ids that exist nowhere still return 404.
export const dynamic = 'force-static';
export const revalidate = 3600;
export const dynamicParams = true;
export function generateStaticParams() { return []; }
export async function generateMetadata({ params }: Props) {
 const { slug } = await params;
 return articleRouteMetadata(`/guides/${slug}`);
}
export default async function Page({ params }: Props) {
 const { slug } = await params;
 return renderArticleRoute(`/guides/${slug}`);
}
