"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Phone, User, Loader2, CheckCircle, BookOpen, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trackConversion } from '@/lib/gtag';
import { getStoredUtm } from '@/lib/utm';
import { validateIndianMobile } from '@/lib/validation';
import { useSiteContent } from '@/components/cms/SiteContentProvider';
import { fillTemplate, whatsappUrl } from '@/lib/cms/site-helpers';

interface ExamCounsellingDialogProps {
    isOpen: boolean;
    onClose: () => void;
    examName: string;
    examFullName?: string;
}

export function ExamCounsellingDialog({ isOpen, onClose, examName, examFullName }: ExamCounsellingDialogProps) {
    const { forms, site } = useSiteContent();
    const [formData, setFormData] = useState({ fullName: '', phone: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState('');

    const displayName = examFullName || examName;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const phoneCheck = validateIndianMobile(formData.phone, forms.phoneErrors);
        if (!phoneCheck.isValid) {
            setError(phoneCheck.error || forms.common.invalidPhoneFallback);
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    utm: getStoredUtm(),
                    firstName: formData.fullName,
                    phone: phoneCheck.cleanPhone || formData.phone,
                    leadType: 'Exam Counselling',
                    message: `Interested in ${examName} counselling`,
                    interestedCollege: examName,
                }),
            });

            const resData = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(resData?.error || forms.common.submitFailed);
            }

            await trackConversion({
                leadId: resData?.leadId,
                leadType: "Exam Counselling",
                exam: examName,
                phone: phoneCheck.cleanPhone || formData.phone,
            });
            setIsSuccess(true);
            handleClose();
            window.location.href = '/thank-you';
        } catch (err) {
            setError(err instanceof Error ? err.message : forms.common.genericError);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isSubmitting) {
            onClose();
            setFormData({ fullName: '', phone: '' });
            setError('');
            setIsSuccess(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop with blur */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md"
                        onClick={handleClose}
                    />

                    {/* Dialog */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 30 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div
                            className="relative w-full max-w-md bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden pointer-events-auto"
                            onClick={(e) => e.stopPropagation()}
                        >

                            {/* Close button */}
                            <button
                                onClick={handleClose}
                                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
                                disabled={isSubmitting}
                            >
                                <X className="h-4 w-4" />
                            </button>

                            {/* Content */}
                            <div className="p-8">
                                {isSuccess ? (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="text-center py-6"
                                    >
                                        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                                        <h3 className="text-xl font-bold text-white mb-2">{forms.common.successTitle}</h3>
                                        <p className="text-zinc-400">{fillTemplate(forms.examCounselling.successMessage, { exam: examName, displayName })}</p>
                                    </motion.div>
                                ) : (
                                    <>
                                        {/* Title */}
                                        <div className="mb-6">
                                            <div className="flex items-center gap-2 mb-2">
                                                <BookOpen className="h-5 w-5 text-[#f6c804]" />
                                                <span className="text-[#f6c804] text-sm font-medium">{fillTemplate(forms.examCounselling.badge, { exam: examName, displayName })}</span>
                                            </div>
                                            <h2 className="text-2xl font-bold text-white">{forms.examCounselling.title}</h2>
                                            <p className="text-zinc-400 mt-1">{fillTemplate(forms.examCounselling.subtitle, { exam: examName, displayName })}</p>
                                        </div>

                                        <form data-form="exam_counselling" onSubmit={handleSubmit} className="space-y-5">
                                            {/* Full Name */}
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-zinc-300">{forms.common.nameLabel}</label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                                                    <input
                                                        type="text"
                                                        required
                                                        placeholder={forms.common.namePlaceholder}
                                                        value={formData.fullName}
                                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                                        className="w-full h-12 pl-10 pr-4 rounded-lg bg-zinc-800 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 placeholder:text-xs focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* Phone */}
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-zinc-300">{forms.common.phoneLabel}</label>
                                                <div className="relative">
                                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                                                    <input
                                                        type="tel"
                                                        required
                                                        placeholder={forms.common.phonePlaceholder}
                                                        value={formData.phone}
                                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                        className="w-full h-12 pl-10 pr-4 rounded-lg bg-zinc-800 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 placeholder:text-xs focus:border-[#f6c804] focus:ring-1 focus:ring-[#f6c804] outline-none transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {error && (
                                                <p className="text-red-400 text-sm">{error}</p>
                                            )}

                                            <Button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-full h-12 bg-[#f6c804] hover:bg-[#e5b703] text-black font-bold rounded-lg transition-all"
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                        {forms.common.submittingLabel}
                                                    </>
                                                ) : (
                                                    fillTemplate(forms.examCounselling.submitLabel, { exam: examName, displayName })
                                                )}
                                            </Button>

                                            <div className="relative my-4">
                                                <div className="absolute inset-0 flex items-center">
                                                    <span className="w-full border-t border-zinc-700"></span>
                                                </div>
                                                <div className="relative flex justify-center text-xs uppercase">
                                                    <span className="bg-zinc-900 px-2 text-zinc-500">{forms.common.orText}</span>
                                                </div>
                                            </div>

                                            <a
                                                href={whatsappUrl(site.company)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block w-full"
                                            >
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="w-full h-12 border-green-600 text-green-500 hover:bg-green-600/10 hover:text-green-500 font-bold rounded-lg transition-all gap-2"
                                                >
                                                    <MessageCircle className="h-5 w-5" />
                                                    {forms.common.whatsappLabel}
                                                </Button>
                                            </a>

                                            <p className="text-xs text-center text-zinc-500">
                                                {forms.common.consent}
                                            </p>
                                        </form>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
