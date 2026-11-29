import { publishedArticles } from "@/lib/content";
export const GUIDE_PAGE_SIZE = 60;
export const directoryGuides = publishedArticles.filter((item) => item.category !== "Blog");
export const guidePageCount = Math.ceil(directoryGuides.length / GUIDE_PAGE_SIZE);
export const guidePagePath = (page: number) => page === 1 ? "/guides" : `/guides/page/${page}`;
export function guidePageItems(page: number) {
    if (!Number.isInteger(page) || page < 1 || page > guidePageCount) return undefined;
    return directoryGuides.slice((page - 1) * GUIDE_PAGE_SIZE, page * GUIDE_PAGE_SIZE);
}
export const guideDirectoryPagePaths = () => Array.from({ length: guidePageCount }, (_, index) => guidePagePath(index + 1));
