"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import searchIndex from "@/content/search-index.json";

type Entry = { path: string; title: string; description: string; category: string };
const library = searchIndex.filter((item) => item.category !== "Blog");
export function GuideDirectory({ items, start = 1, total = items.length }: { items: Entry[]; start?: number; total?: number }) {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All topics");
    const categories = ["All topics", ...new Set(library.map((item) => item.category))];
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const searching = words.length > 0 || category !== "All topics";
    const filtered = searching ? library.filter((item) => (category === "All topics" || item.category === category) && words.every((word) => `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(word))) : items;
    const visible = filtered.slice(0, 100);
    return <>
        <div className="reading-filters"><label htmlFor="guide-search">Search the full library<div><Search size={19} aria-hidden="true" /><input id="guide-search" type="search" placeholder="Try fees, IEMJEE, CSE or hostel" value={query} onChange={(e) => setQuery(e.target.value)} /></div></label><label htmlFor="guide-category">Browse a topic<select id="guide-category" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((name) => <option key={name}>{name}</option>)}</select></label></div>
        <p className="reading-result-count" role="status">{searching ? `${filtered.length} matching guides${filtered.length > 100 ? "; first 100 shown. Narrow the search for more specific results." : ""}` : `Showing ${start}–${start + items.length - 1} of ${total} guides`}</p>
        {visible.length ? <div className="reading-directory">{visible.map((item) => <Link key={item.path} href={item.path}><span>{item.category}</span><h2>{item.title}</h2><p>{item.description}</p><ArrowUpRight size={20} aria-hidden="true" /></Link>)}</div> : <div className="reading-empty"><h2>No matching guides</h2><p>Try a broader term or choose another topic.</p><button className="reading-button" onClick={() => { setQuery(""); setCategory("All topics"); }}>Clear search</button></div>}
    </>;
}
