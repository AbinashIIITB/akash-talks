import { GuideLibraryPage } from "@/components/content/GuideLibraryPage";
import { contentMetadata } from "@/lib/content";
export const metadata = contentMetadata("/guides", "IEM and UEM admission and exam preparation library", "Browse IEM/UEM admission decisions, fees, course comparisons and original IEMJEE/IEMCET preparation lessons with scoped sources.");
export default function Page() { return <GuideLibraryPage />; }
