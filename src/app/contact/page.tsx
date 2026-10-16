import ContactPageClient from "./ContactPageClient";
import { sitePageByPath, sitePageMetadata } from "@/lib/seo";

export const metadata = sitePageMetadata(sitePageByPath("/contact"));

export default function ContactPage() {
    return <ContactPageClient />;
}
