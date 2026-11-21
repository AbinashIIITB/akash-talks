import { articleRouteMetadata, renderArticleRoute, sectionPaths } from "@/lib/cms/record-article-route";

type Props = { params: Promise<{ slug?: string[] }> };
// Records added in the admin render on demand; ids that exist nowhere still return 404.
export const dynamic = 'force-dynamic';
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
