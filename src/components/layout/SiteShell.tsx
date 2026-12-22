"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/ui/floating-contact";
import { CounsellingDialog } from "@/components/ui/CounsellingDialog";
import { LeadAnalytics } from "@/components/analytics/LeadAnalytics";
import { Analytics } from "@vercel/analytics/next";
import { useSiteContent } from "@/components/cms/SiteContentProvider";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { navbar } = useSiteContent();
  const isAdmin = pathname === "/admin" || pathname?.startsWith("/admin/");
  if (isAdmin) {
    return (
      <main id="admin-root" className="min-h-screen">
        {children}
      </main>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar />
      <a className="skip-content" href="#main-content">
        {navbar.skipToContent}
      </a>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <FloatingContact />
      <CounsellingDialog key={pathname} />
      <LeadAnalytics />
      <Analytics />
    </div>
  );
}
