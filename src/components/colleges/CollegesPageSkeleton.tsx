import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap, Stethoscope, Building2 } from "lucide-react";

export default function CollegesPageSkeleton() {
  return (
    <div className="min-h-screen bg-background pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Top <span className="text-yellow-500">Colleges</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover premier institutions for your higher education journey.
            Get direct admission insights and expert guidance.
          </p>
        </div>

        {/* College Type Toggle Skeletons */}
        <div className="flex justify-center flex-wrap gap-4 pt-4">
          <div className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold border-2 border-border text-muted-foreground/40 bg-card/50">
            <Building2 className="h-5 w-5 opacity-40" />
            <span>All Colleges</span>
          </div>
          <div className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold border-2 border-[#f6c804]/20 text-[#f6c804]/40 bg-card/50">
            <GraduationCap className="h-5 w-5 opacity-40" />
            <span>Engineering</span>
          </div>
          <div className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold border-2 border-border text-muted-foreground/40 bg-card/50">
            <Stethoscope className="h-5 w-5 opacity-40" />
            <span>Medical</span>
          </div>
        </div>

        {/* State Filter Skeletons */}
        <div className="flex flex-wrap justify-center gap-2 pt-2 pb-4">
          {["All States", "West Bengal", "Maharashtra", "Karnataka", "Tamil Nadu"].map((state, idx) => (
            <div
              key={idx}
              className="px-4 py-2 rounded-full text-sm font-medium border border-border text-muted-foreground/40 bg-card/50"
            >
              {state}
            </div>
          ))}
        </div>

        {/* College Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="relative bg-card rounded-2xl overflow-hidden border border-border shadow-sm flex flex-col p-3"
            >
              {/* Image Skeleton */}
              <div className="relative h-48 w-full rounded-2xl overflow-hidden">
                <Skeleton className="absolute inset-0 w-full h-full" />
              </div>

              {/* Card Details Skeleton */}
              <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  {/* College Title */}
                  <Skeleton className="h-6 w-11/12" />
                  
                  {/* Location indicator */}
                  <div className="flex items-center gap-2 pt-1">
                    <Skeleton className="h-4 w-4 rounded-full" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>

                  {/* Description lines */}
                  <div className="space-y-2 pt-2">
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-11/12" />
                  </div>
                </div>

                {/* Details Button Skeleton */}
                <div className="pt-4 mt-auto">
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
