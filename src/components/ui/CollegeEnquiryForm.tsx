"use client";

import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, CheckCircle } from 'lucide-react';
import { trackConversion } from '@/lib/gtag';
import { getStoredUtm } from '@/lib/utm';
import { validateIndianMobile } from '@/lib/validation';
import { useSiteContent } from '@/components/cms/SiteContentProvider';
import { fillTemplate } from '@/lib/cms/site-helpers';

interface CollegeEnquiryFormProps {
    collegeName: string;
}

export function CollegeEnquiryForm({ collegeName }: CollegeEnquiryFormProps) {
    const { forms } = useSiteContent();
    const f = forms.collegeEnquiry;
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        email: '',
    });
    const locked = useRef(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (locked.current) return;
        setError('');

        const phoneCheck = validateIndianMobile(formData.phone, forms.phoneErrors);
        if (!phoneCheck.isValid) {
            setError(phoneCheck.error || forms.common.invalidPhoneFallback);
            return;
        }

        locked.current = true;
        setIsSubmitting(true);

        try {
            // Split full name into first and last
            const nameParts = formData.fullName.trim().split(' ');
            const firstName = nameParts[0] || '';
            const lastName = nameParts.slice(1).join(' ') || '';

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    utm: getStoredUtm(),
                    sourcePage: window.location.pathname,
                    firstName,
                    lastName,
                    phone: phoneCheck.cleanPhone || formData.phone,
                    email: formData.email,
                    message: `Interested in admission at ${collegeName}`,
                    leadType: 'College Query',
                    interestedCollege: collegeName,
                }),
            });

            const resData = await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(resData?.error || forms.common.submitFailed);
            }

            await trackConversion({
                leadId: resData?.leadId,
                leadType: "College Query",
                college: collegeName,
            });
            setIsSuccess(true);
            setFormData({ fullName: '', phone: '', email: '' });
            window.location.href = '/thank-you';
        } catch (err) {
            setError(err instanceof Error ? err.message : forms.common.genericError);
        } finally {
            locked.current = false;
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">{f.successTitle}</h3>
                <p className="text-sm text-muted-foreground">{fillTemplate(f.successMessage, { college: collegeName })}</p>
                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setIsSuccess(false)}
                >
                    {f.anotherLabel}
                </Button>
            </div>
        );
    }

    return (
        <form data-form="college_enquiry" onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-2">
                <Input
                    aria-label={f.namePlaceholder} autoComplete="name" placeholder={f.namePlaceholder}
                    className="bg-muted/50"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    required
                />
            </div>
            <div className="space-y-2">
                <Input
                    type="tel"
                    aria-label={f.phonePlaceholder} autoComplete="tel" placeholder={f.phonePlaceholder}
                    className="bg-muted/50"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                />
            </div>
            <div className="space-y-2">
                <Input
                    type="email"
                    aria-label={`${f.emailPlaceholder} (optional)`} autoComplete="email" placeholder={`${f.emailPlaceholder} (optional)`}
                    className="bg-muted/50"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
            </div>

            {error && <p role="alert" className="text-red-500 text-sm">{error}</p>}

            <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#f6c804] hover:bg-[#e5b703] text-black font-bold"
            >
                {isSubmitting ? (
                    <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {f.submittingLabel}
                    </>
                ) : (
                    "Request counselling"
                )}
            </Button>
            <p className="text-xs leading-5 text-muted-foreground">
                By submitting, you ask Akash Talks to contact you about this enquiry. <a href="/privacy-policy" className="underline">Privacy policy</a>
            </p>
        </form>
    );
}
