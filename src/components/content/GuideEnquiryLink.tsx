"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCounsellingDialog } from "@/components/providers/CounsellingDialogProvider";

export function GuideEnquiryLink({ guidePath, label }: { guidePath: string; label: string }) {
    const { openDialog } = useCounsellingDialog();

    return (
        <Link
            className="reading-button"
            data-counselling-context={guidePath}
            href={`/contact?guide=${encodeURIComponent(guidePath)}#enquiry`}
            onClick={(event) => {
                if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                openDialog(guidePath);
            }}
        >
            {label} <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
    );
}
