"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import { CmsIcon } from "@/components/cms/CmsIcon";
import searchIndex from "@/content/search-index.json";
import { guideDirectoryLabelDefaults, type GuideDirectoryLabels } from "@/content/cms/guides-index.defaults";

type Entry = { path: string; title: string; description: string; category: string };
const library = searchIndex.filter((item) => item.category !== "Blog");
export function GuideDirectory({ items, start = 1, total = items.length, labels = guideDirectoryLabelDefaults }: { items: Entry[]; start?: number; total?: number; labels?: GuideDirectoryLabels }) {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState(labels.allTopics);
    const categories = [labels.allTopics, ...new Set(library.map((item) => item.category))];
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const searching = words.length > 0 || category !== labels.allTopics;
    const filtered = searching ? library.filter((item) => (category === labels.allTopics || item.category === category) && words.every((word) => `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(word))) : items;
    const visible = filtered.slice(0, 100);
    return <>
        <div className="reading-filters"><label htmlFor="guide-search">{labels.searchLabel}<div><CmsIcon name={labels.searchIcon} known={{ search: Search }} fallback={Search} size={19} aria-hidden={true} /><input id="guide-search" type="search" placeholder={labels.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} /></div></label><label htmlFor="guide-category">{labels.topicLabel}<select id="guide-category" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((name) => <option key={name}>{name}</option>)}</select></label></div>
        <p className="reading-result-count" role="status">{searching ? `${labels.matchingText.replace("{count}", String(filtered.length))}${filtered.length > 100 ? labels.truncatedText : ""}` : labels.showingText.replace("{start}", String(start)).replace("{end}", String(start + items.length - 1)).replace("{total}", String(total))}</p>
        {visible.length ? <div className="reading-directory">{visible.map((item) => <Link key={item.path} href={item.path}><span>{item.category}</span><h2>{item.title}</h2><p>{item.description}</p><CmsIcon name={labels.cardIcon} known={{ "arrow-up-right": ArrowUpRight }} fallback={ArrowUpRight} size={20} aria-hidden={true} /></Link>)}</div> : <div className="reading-empty"><h2>{labels.emptyTitle}</h2><p>{labels.emptyText}</p><button className="reading-button" onClick={() => { setQuery(""); setCategory(labels.allTopics); }}>{labels.clearLabel}</button></div>}
    </>;
}
