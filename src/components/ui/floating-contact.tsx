"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCounsellingDialog } from "@/components/providers/CounsellingDialogProvider";
import { useSiteContent } from "@/components/cms/SiteContentProvider";
import { CmsIcon } from "@/components/cms/CmsIcon";

// Keep mobile actions clear of on-page enquiry cards.
export function useVisibleEnquiryCard() {
    const pathname = usePathname();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const cards = Array.from(document.querySelectorAll("[data-enquiry-card]"));
        const intersecting = new Set(cards.filter(card => {
            const bounds = card.getBoundingClientRect();
            return bounds.bottom > 0 && bounds.top < window.innerHeight;
        }));
        setVisible(intersecting.size > 0);

        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.isIntersecting) intersecting.add(entry.target);
                else intersecting.delete(entry.target);
            }
            setVisible(intersecting.size > 0);
        });
        cards.forEach(card => observer.observe(card));
        return () => observer.disconnect();
    }, [pathname]);

    return visible;
}

export function FloatingContact() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();
    const enquiryVisible = useVisibleEnquiryCard();
    const { openDialog } = useCounsellingDialog();
    const { floating } = useSiteContent();

    // Listen for menu open state
    useEffect(() => {
        const observer = new MutationObserver(() => {
            setIsMenuOpen(document.body.hasAttribute('data-menu-open'));
        });
        observer.observe(document.body, { attributes: true, attributeFilter: ['data-menu-open'] });
        return () => observer.disconnect();
    }, []);

    // Don't show on contact page
    if (floating.hideOnPaths.includes(pathname)) return null;

    return (
        <div className={`fixed bottom-6 right-6 z-50 flex-col items-end pointer-events-none transition-opacity duration-200 ${enquiryVisible ? "hidden lg:flex" : "flex"} ${isMenuOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            {/* Pulse Ring Animation - Ultra Smooth */}
            <div className="absolute -inset-6 flex items-center justify-center overflow-hidden pointer-events-none">
                <motion.div
                    className="absolute h-14 w-14 rounded-full bg-[#f6c804]/25"
                    animate={{
                        scale: [1, 1.4, 1.8, 2.2],
                        opacity: [0, 0.4, 0.2, 0],
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                        times: [0, 0.2, 0.6, 1],
                    }}
                />
                <motion.div
                    className="absolute h-14 w-14 rounded-full bg-[#f6c804]/15"
                    animate={{
                        scale: [1, 1.3, 1.6, 2],
                        opacity: [0, 0.3, 0.15, 0],
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                        times: [0, 0.2, 0.6, 1],
                        delay: 1,
                    }}
                />
            </div>

            {/* Toggle Button - Opens Dialog Directly */}
            <AnimatePresence>
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{
                        scale: 1,
                        y: [0, -3, 0],
                    }}
                    transition={{
                        scale: { duration: 0.4, ease: [0.34, 1.56, 0.64, 1] },
                        y: {
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                            repeatDelay: 3,
                        }
                    }}
                    exit={{ scale: 0 }}
                    whileHover={{ scale: 1.08, transition: { duration: 0.2 } }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openDialog()}
                    className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f6c804] text-black shadow-lg"
                    {...(floating.ariaLabel ? { "aria-label": floating.ariaLabel } : {})}
                >
                    <CmsIcon name={floating.icon} known={{ phone: Phone }} fallback={Phone} className="h-6 w-6" />
                </motion.button>
            </AnimatePresence>
        </div>
    );
}

