import { cn } from "@/lib/utils"

/**
 * A premium skeleton loading block with a directional shimmer animation.
 * Uses dedicated light/dark mode gradient color stops defined in globals.css
 * via the `skeleton-block` and `skeleton-shimmer` utility classes.
 */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-md skeleton-block skeleton-shimmer",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
