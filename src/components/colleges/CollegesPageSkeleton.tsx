import { Skeleton } from "@/components/ui/skeleton";

export default function CollegesPageSkeleton() {
  return (
    <div
      className="min-h-screen bg-background pt-24 pb-12 px-4 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading colleges"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* ── Page Header ── */}
        <div className="text-center space-y-4">
          <Skeleton className="h-11 sm:h-14 w-56 sm:w-72 mx-auto rounded-lg" />
          <div className="space-y-2 max-w-2xl mx-auto">
            <Skeleton className="h-5 w-5/6 mx-auto rounded-md" />
            <Skeleton className="h-5 w-4/6 mx-auto rounded-md" />
          </div>
        </div>

        {/* ── College Type Toggle ── */}
        <div className="flex justify-center flex-wrap gap-4 pt-4">
          {["All Colleges", "Engineering", "Medical"].map((label, i) => (
            <Skeleton
              key={label}
              className="h-12 rounded-full"
              style={{
                width: `${label.length * 11 + 48}px`,
                animationDelay: `${i * 100}ms`,
              }}
            />
          ))}
        </div>

        {/* ── State Filter Pills ── */}
        <div className="flex flex-wrap justify-center gap-2 pt-2 pb-4">
          {["All", "West Bengal", "Maharashtra", "Karnataka", "Tamil Nadu", "Odisha", "Uttarakhand"].map(
            (state, i) => (
              <Skeleton
                key={state}
                className="h-9 rounded-full"
                style={{
                  width: `${state.length * 8 + 32}px`,
                  animationDelay: `${i * 80}ms`,
                }}
              />
            )
          )}
        </div>

        {/* ── College Cards Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="relative rounded-2xl overflow-hidden border skeleton-card flex flex-col shadow-sm"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              {/* Image Area */}
              <div className="relative h-48 w-full overflow-hidden">
                <Skeleton className="absolute inset-0 w-full h-full" />
                {/* Type Badge Ghost */}
                <div className="absolute top-3 right-3">
                  <Skeleton className="h-6 w-14 rounded-full" />
                </div>
                {/* Bottom gradient ghost */}
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/10 dark:from-black/20 to-transparent" />
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-4 flex-1 flex flex-col">
                {/* College Name */}
                <Skeleton className="h-6 w-11/12 rounded-md" />

                {/* Location Row */}
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-4 rounded-full shrink-0" />
                  <Skeleton className="h-4 w-1/3 rounded-md" />
                </div>

                {/* Description Lines */}
                <div className="space-y-2 pt-1">
                  <Skeleton className="h-3.5 w-full rounded-sm" />
                  <Skeleton className="h-3.5 w-5/6 rounded-sm" />
                </div>

                {/* Separator + Button */}
                <div className="pt-3 mt-auto space-y-4">
                  <div className="h-px w-full bg-border/30" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
