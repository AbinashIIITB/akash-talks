import { LayoutContainer } from "@/components/layout/LayoutContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { siteDefaults } from "@/content/cms/site.defaults";

export function YouTubeSectionSkeleton({ ariaLabel = siteDefaults.youtube.loadingAria }: { ariaLabel?: string }) {
  return (
    <section
      id="youtube-section"
      className="w-full py-12 md:py-20"
      aria-busy="true"
      aria-label={ariaLabel}
    >
      <LayoutContainer>
        {/* ── Header ── */}
        <div className="text-center space-y-4 mb-10">
          <Skeleton className="h-10 md:h-12 w-64 md:w-80 mx-auto rounded-lg" />
          <Skeleton className="h-5 w-72 md:w-[28rem] mx-auto rounded-md" />
          <Skeleton className="h-1.5 w-24 mx-auto mt-6 rounded-full" />
        </div>

        {/* ── Tab Pills ── */}
        <div className="flex justify-center gap-4 mb-8">
          <Skeleton className="h-11 w-36 rounded-full" />
          <Skeleton className="h-11 w-36 rounded-full" />
        </div>

        {/* ── Video Cards Grid ── */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 min-h-[300px]">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="relative overflow-hidden rounded-3xl border skeleton-card p-3 flex flex-col"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              {/* Thumbnail */}
              <div className="aspect-video w-full rounded-2xl overflow-hidden relative">
                <Skeleton className="absolute inset-0 w-full h-full rounded-2xl" />
                {/* Play Button Ghost */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-14 h-14 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                    <div className="w-0 h-0 ml-1 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-l-[14px] border-l-black/10 dark:border-l-white/10" />
                  </div>
                </div>
                {/* Duration Badge Ghost */}
                <div className="absolute bottom-2 right-2">
                  <Skeleton className="h-5 w-12 rounded-md" />
                </div>
              </div>

              {/* Video Info */}
              <div className="p-4 space-y-3">
                {/* Title – two lines of different widths */}
                <Skeleton className="h-5 w-full rounded-md" />
                <Skeleton className="h-5 w-3/4 rounded-md" />

                {/* Meta row: view count */}
                <div className="flex items-center gap-2 pt-1">
                  <Skeleton className="h-4 w-4 rounded-full shrink-0" />
                  <Skeleton className="h-3.5 w-20 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Footer Action Buttons ── */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Skeleton className="h-11 w-40 rounded-full" />
          <Skeleton className="h-11 w-52 rounded-full" />
        </div>
      </LayoutContainer>
    </section>
  );
}
