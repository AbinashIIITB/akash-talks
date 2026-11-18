"use client";

// Makes site-wide CMS content available to client components (navbar, footer, dialogs, ...).
// Outside the provider, useSiteContent() falls back to the built-in defaults, so components render
// exactly as before when no provider is mounted.
import { createContext, useContext, type ReactNode } from "react";
import { siteDefaults, type SiteClientContent } from "@/content/cms/site.defaults";
import { navbarDefaults, type NavbarContent } from "@/content/cms/navbar.defaults";
import { footerDefaults, type FooterContent } from "@/content/cms/footer.defaults";
import { floatingDefaults, type FloatingContent } from "@/content/cms/floating.defaults";
import { formsDefaults, type FormsContent } from "@/content/cms/forms.defaults";

export interface SiteContentValue {
  site: SiteClientContent;
  navbar: NavbarContent;
  footer: FooterContent;
  floating: FloatingContent;
  forms: FormsContent;
}

export const defaultSiteContent: SiteContentValue = {
  site: { name: siteDefaults.name, company: siteDefaults.company, youtube: siteDefaults.youtube },
  navbar: navbarDefaults,
  footer: footerDefaults,
  floating: floatingDefaults,
  forms: formsDefaults,
};

const SiteContentContext = createContext<SiteContentValue>(defaultSiteContent);

export function SiteContentProvider({ value, children }: { value: Partial<SiteContentValue>; children: ReactNode }) {
  return <SiteContentContext.Provider value={{ ...defaultSiteContent, ...value }}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContentValue {
  return useContext(SiteContentContext);
}
