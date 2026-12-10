import { articleRouteMetadata, renderArticleRoute, sectionPaths } from "@/lib/cms/record-article-route";

type Props = { params: Promise<{ slug?: string[] }> };
// Cache public HTML. Records added after the build can still render on demand.
export const dynamic = 'force-static';
export const revalidate = 3600;
export const dynamicParams = true;
const pathOf = (slug: string[]) => `/iem${slug.length ? `/${slug.join("/")}` : ""}`;
export async function generateStaticParams() {
    return (await sectionPaths("/iem")).map((path) => ({ slug: path === "/iem" ? [] : path.slice(5).split("/") }));
}
export async function generateMetadata({ params }: Props) {
    const { slug = [] } = await params;
    return articleRouteMetadata(pathOf(slug));
}
export default async function Page({ params }: Props) {
    const { slug = [] } = await params;
    return renderArticleRoute(pathOf(slug));
}
