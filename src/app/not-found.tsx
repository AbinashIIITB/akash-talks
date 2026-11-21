import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/cms/content";
import type { NotFoundContent } from "@/content/cms/not-found.defaults";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = 'force-dynamic';

export default async function NotFound() {
  const c = await getContent<NotFoundContent>("not-found");
  return (
    <div className="reading-surface">
      <div className="reading-shell">
        <header className="reading-hero">
          <h1>{c.heading}</h1>
          <p className="reading-deck">{c.deck}</p>
        </header>
        <nav className="reading-shortcuts" aria-label={c.linksAriaLabel}>
          {c.links.map((l) => (
            <Link key={l.href + l.label} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
