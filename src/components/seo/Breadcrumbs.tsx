export function Breadcrumbs({ items, ariaLabel = "Breadcrumb" }: { items: { name: string; href?: string }[]; ariaLabel?: string }) {
    return (
        <nav aria-label={ariaLabel} className="text-sm text-muted-foreground mb-6">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {items.map((item, index) => (
                    <li key={`${item.name}-${index}`} className="flex items-center gap-2">
                        {index > 0 && <span aria-hidden="true">/</span>}
                        {item.href ? (
                            <a href={item.href} className="hover:text-foreground">
                                {item.name}
                            </a>
                        ) : (
                            <span className="text-foreground">{item.name}</span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
