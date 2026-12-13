import { contentMetadata } from "@/lib/content";
import Planner from "./Planner";

export const metadata = contentMetadata("/tools/iemjee-study-planner", "IEMJEE Weekly Study Planner | Akash Talks", "Build a realistic weekly IEMJEE preparation plan around your available study hours, timeline and weakest subject.");

export default function Page() { return <Planner />; }
