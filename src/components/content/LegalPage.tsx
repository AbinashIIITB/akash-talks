// Shared renderer for the privacy policy and terms pages (numbered legal sections).
import type { LegalContent } from "@/content/cms/legal-schema";

export function LegalPage({ content }: { content: LegalContent }) {
    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-16 max-w-4xl">
                <h1 className="text-4xl font-bold mb-8">{content.title}</h1>
                <p className="text-muted-foreground mb-8">{content.lastUpdated}</p>

                <div className="prose prose-lg dark:prose-invert max-w-none space-y-8">
                    {(content.sections || []).map((section, i) => {
                        const bullets = section.bullets || [];
                        const contact = section.contactLines || [];
                        return (
                            <section key={i}>
                                <h2 className="text-2xl font-semibold mb-4">{section.heading}</h2>
                                {section.intro ? (
                                    <p className={`text-muted-foreground leading-relaxed${bullets.length && !section.tightIntro ? " mb-4" : ""}`}>
                                        {section.intro}
                                    </p>
                                ) : null}
                                {bullets.length ? (
                                    <ul className={`list-disc pl-6 text-muted-foreground space-y-2${section.tightIntro ? " mt-4" : ""}`}>
                                        {bullets.map((b, j) => <li key={j}>{b}</li>)}
                                    </ul>
                                ) : null}
                                {section.outro ? (
                                    <p className="text-muted-foreground leading-relaxed mt-4">{section.outro}</p>
                                ) : null}
                                {contact.length ? (
                                    <div className="mt-4 p-4 bg-muted rounded-lg">
                                        {contact.map((line, j) => (
                                            <p key={j} className={j === 0 ? "font-medium" : "text-muted-foreground"}>{line}</p>
                                        ))}
                                    </div>
                                ) : null}
                            </section>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
