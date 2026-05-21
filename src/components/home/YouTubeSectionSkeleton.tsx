import { LayoutContainer } from "@/components/layout/LayoutContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, TrendingUp } from "lucide-react";

export function YouTubeSectionSkeleton() {
  return (
    <section id="youtube-section" className="w-full py-12 md:py-20 bg-background">
      <LayoutContainer>
        {/* Header matching original section */}
        <div className="text-center space-y-4 mb-10">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold">
            Latest from <span className="gradient-text-yellow">YouTube</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Watch our latest videos for college reviews, exam tips, and admission guidance.
          </p>
          <div className="h-1.5 w-24 bg-[#f6c804] mx-auto mt-6 rounded-full" />
        </div>

        {/* Tabs skeleton */}
        <div className="flex justify-center gap-4 mb-8">
          <div className="flex items-center gap-2 px-6 py-3 rounded-full font-medium border bg-card/50 text-muted-foreground/50 border-border/50">
            <Play className="h-4 w-4 opacity-50" />
            <span>Fresh Content</span>
          </div>
          <div className="flex items-center gap-2 px-6 py-3 rounded-full font-medium border bg-card/50 text-muted-foreground/50 border-border/50">
            <TrendingUp className="h-4 w-4 opacity-50" />
            <span>Most Watched</span>
          </div>
        </div>

        {/* Video Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 min-h-[300px]">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/50 p-3 flex flex-col"
            >
              {/* Thumbnail Skeleton */}
              <div className="aspect-video w-full rounded-2xl overflow-hidden relative">
                <Skeleton className="absolute inset-0 w-full h-full" />
              </div>

              {/* Text Info Skeleton */}
              <div className="p-4 space-y-3">
                {/* Title Lines */}
                <Skeleton className="h-5 w-11/12" />
                <Skeleton className="h-5 w-4/5" />
                
                {/* Views Info */}
                <div className="flex items-center gap-2 pt-2">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Buttons Skeleton */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <div className="w-40 h-11 rounded-full border border-border bg-card/50 flex items-center justify-center">
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="w-48 h-11 rounded-full border border-border bg-card/50 flex items-center justify-center">
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </LayoutContainer>
    </section>
  );
}
