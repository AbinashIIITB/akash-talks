// Renders CMS text with two tiny conveniences: "[label](href)" links and "\n" line breaks.
// Internal hrefs use next/link; http(s) hrefs open in a new tab. Server- and client-safe.
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

function renderLine(line: string): ReactNode[] {
    const out: ReactNode[] = [];
    let last = 0;
    let key = 0;
    for (const match of line.matchAll(LINK)) {
        const index = match.index ?? 0;
        if (index > last) out.push(line.slice(last, index));
        const [, label, href] = match;
        out.push(/^https?:\/\//i.test(href)
            ? <a key={key++} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
            : <Link key={key++} href={href}>{label}</Link>);
        last = index + match[0].length;
    }
    if (last < line.length) out.push(line.slice(last));
    return out;
}

export function InlineText({ text }: { text?: string }) {
    if (!text) return null;
    return <>{text.split("\n").map((line, i) => <Fragment key={i}>{i > 0 && <br />}{renderLine(line)}</Fragment>)}</>;
}
