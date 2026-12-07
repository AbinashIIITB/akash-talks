export function isCounsellingPopupGuide(pathname: string) {
    return /^\/iem(?:\/exams\/iemjee)?\/?$/.test(pathname)
        || /^\/guides\/(?:iem-exam-[a-z-]+|mba-(?:iem-uem|eligibility-documents-iem-uem|fees-cashflow-iem-uem))\/?$/.test(pathname);
}
