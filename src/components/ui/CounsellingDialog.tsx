"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useCounsellingDialog } from "@/components/providers/CounsellingDialogProvider";
import { IemProgrammeEnquiryForm } from "./IemProgrammeEnquiryForm";

export function CounsellingDialog() {
    const pathname = usePathname();
    const { isOpen, guidePath, openDialog, closeDialog } = useCounsellingDialog();
    const dialog = useRef<HTMLDialogElement>(null);
    const offered = useRef(false);
    const bengali = pathname.startsWith("/iem/enquiry/bn/");
    const iem = /^\/iem(?:\/|$)/.test(pathname) || /^\/guides\/.*\biem(?:jee|cet)?\b/.test(pathname);
    const collegePage = /^\/(medical-)?colleges\/[^/]+/.test(pathname);
    const examPage = /^\/exams\/[^/]+/.test(pathname);

    useEffect(() => {
        if (isOpen) {
            offered.current = true;
            return;
        }
        if (offered.current || pathname === "/thank-you") return;

        // Never cover an enquiry already in progress, even if the user has left the field.
        const onEdit = (event: Event) => {
            if (event.target instanceof Element && event.target.closest("form")) offered.current = true;
        };
        document.addEventListener("input", onEdit, true);
        const timer = window.setTimeout(() => {
            if (offered.current || document.activeElement?.matches("input, textarea, select, [contenteditable=true]") ||
                document.querySelector('dialog[open], [role="dialog"][aria-modal="true"], [data-enquiry-card] [role="status"]')) return;
            offered.current = true;
            openDialog(/^\/(guides|iem|uem|blog)(\/|$)/.test(pathname) ? pathname : undefined);
        }, 5000);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener("input", onEdit, true);
        };
    }, [isOpen, openDialog, pathname]);

    useEffect(() => {
        const el = dialog.current;
        if (!isOpen || !el) return;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        el.showModal();
        return () => {
            el.close();
            document.body.style.overflow = overflow;
        };
    }, [isOpen]);

    if (!isOpen) return null;
    const pageTitle = typeof document !== "undefined" ? document.querySelector("main h1")?.textContent?.trim() : undefined;
    return (
        <dialog ref={dialog} aria-labelledby="counselling-popup-title"
            onCancel={closeDialog}
            onClick={event => { if (event.target === event.currentTarget) closeDialog(); }}
            className="counselling-popup fixed inset-0 m-auto max-h-[92dvh] w-[min(440px,calc(100%-24px))] overflow-y-auto rounded-[22px] border-0 bg-transparent p-0 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm">
            <div className="relative">
                <button type="button" aria-label={bengali ? "বন্ধ করুন" : "Close"}
                    onClick={closeDialog}
                    className="absolute right-2 top-2 grid size-10 place-items-center rounded-full text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-yellow-300">
                    <X size={21} aria-hidden="true" />
                </button>
                <IemProgrammeEnquiryForm popup language={bengali ? "bn" : "en"} programme="Admission"
                    heading={bengali ? "IEM ভর্তি নিয়ে প্রশ্ন আছে?" : iem ? "Ask about IEM admission" : "Get admission guidance"}
                    guidePath={guidePath}
                    exam={examPage ? pageTitle : undefined}
                    interestedCollege={iem ? "IEM Kolkata" : collegePage ? pageTitle : undefined} />
            </div>
        </dialog>
    );
}
