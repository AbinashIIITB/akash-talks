import { contentMetadata } from "@/lib/content";
import CourseFit from "./CourseFit";

export const metadata = contentMetadata("/tools/iem-course-fit", "IEM Course Fit & Branch Comparison | Akash Talks", "Explore IEM and UEM Kolkata engineering branches by your interests, compare course themes and prepare practical admission questions.");

export default function Page() { return <CourseFit />; }
