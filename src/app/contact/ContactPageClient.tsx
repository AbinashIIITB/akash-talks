"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, MapPin, Phone, Clock, Loader2, CheckCircle, AlertCircle, Calendar } from "lucide-react";
import { companyInfo } from "@/lib/data";
import { contactDefaults, type ContactContent } from "@/content/cms/contact.defaults";
import { useCounsellingDialog } from "@/components/providers/CounsellingDialogProvider";
import { useSiteContent } from "@/components/cms/SiteContentProvider";
import { trackConversion } from "@/lib/gtag";
import { getStoredUtm } from "@/lib/utm";
import { validateIndianMobile } from "@/lib/validation";
import { getGuideEnquiry } from "@/lib/guide-enquiry";
import { telHref } from "@/lib/cms/site-helpers";

type ContactCompany = { phones: string[]; email: string; states: string[]; officeTiming?: string; address: { line1: string; line2: string; city: string; pincode: string } };

export default function ContactPageClient({ guideTitle, guidePath, content = contactDefaults, company = companyInfo }: { guideTitle?: string; guidePath?: string; content?: ContactContent; company?: ContactCompany }) {
    const { hero, info, form } = content;
    const enquiry = getGuideEnquiry(guidePath);
    const phones = company.phones.filter(phone => phone.trim()).slice(0, 2);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const { openDialog } = useCounsellingDialog();
    const { forms } = useSiteContent();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitStatus('idle');
        setErrorMessage('');

        const formData = new FormData(e.currentTarget);
        const phone = String(formData.get('phone') || '');
        const phoneCheck = validateIndianMobile(phone, forms.phoneErrors);
        if (!phoneCheck.isValid) {
            setSubmitStatus('error');
            setErrorMessage(phoneCheck.error || form.invalidPhone);
            return;
        }

        setIsSubmitting(true);
        const utm = getStoredUtm();
        const data = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            phone: phoneCheck.cleanPhone || phone,
            email: formData.get('email'),
            message: `${String(formData.get('message') || '')}${guidePath ? `\nGuide: ${guidePath}` : ''}`,
            interestedCollege: guideTitle || '',
            guidePath,
            sourcePage: window.location.pathname,
            utm,
        };

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || form.serverError);
            }

            await trackConversion({
                leadId: result.leadId,
                leadType: "Contact",
                college: guideTitle,
                email: String(data.email || ""),
                phone: String(data.phone || ""),
                campaign: utm.utm_campaign,
                guidePath,
            });
            setSubmitStatus('success');
            (e.target as HTMLFormElement).reset();
            window.location.href = '/thank-you';
        } catch (error) {
            setSubmitStatus('error');
            setErrorMessage(error instanceof Error ? error.message : form.submitFailed);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-start justify-center pt-24 pb-12 px-4">
            <div className="container max-w-5xl mx-auto">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl">{hero.title}</h1>
                        {guideTitle && <p className="text-sm font-medium">{hero.enquiryLabel} {guideTitle}</p>}
                        <p className="max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            {enquiry?.introduction ?? hero.subtitle}
                        </p>
                        {enquiry && <p className="text-sm text-muted-foreground">Akash Talks provides independent counselling. Admission offers come from the institution.</p>}
                    </div>
                    <Button
                        onClick={() => openDialog(guidePath)}
                        className="mt-4 bg-[#f6c804] hover:bg-[#e5b703] text-black font-bold px-8 py-3 rounded-full"
                        size="lg"
                    >
                        <Calendar className="mr-2 h-5 w-5" />
                        {hero.consultLabel}
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
                    {/* Contact Info */}
                    <div className="space-y-8">
                        <div className="flex items-start space-x-4">
                            <div className="p-3 bg-primary/10 rounded-full">
                                <MapPin className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">{info.visitTitle}</h3>
                                <p className="text-muted-foreground">
                                    {company.address.line1}<br />
                                    {company.address.line2}<br />
                                    {company.address.city} - {company.address.pincode}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <div className="p-3 bg-primary/10 rounded-full">
                                <Mail className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">{info.emailTitle}</h3>
                                <p className="text-muted-foreground">
                                    {company.email && <a className="underline underline-offset-4 hover:text-foreground" href={`mailto:${company.email}`}>{company.email}</a>}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <div className="p-3 bg-primary/10 rounded-full">
                                <Phone className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">{info.callTitle}</h3>
                                <ul className="space-y-1 text-muted-foreground">
                                    {phones.map(phone => {
                                        const number = phone.replace(/[\s().-]/g, "");
                                        return (
                                            <li key={phone}>
                                                {/^\+?\d{7,15}$/.test(number) ? (
                                                    <a className="underline underline-offset-4 hover:text-foreground" href={telHref({ callNumber: number })}>{phone}</a>
                                                ) : phone}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        </div>
                        <div className="flex items-start space-x-4">
                            <div className="p-3 bg-primary/10 rounded-full">
                                <Clock className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">{info.timingTitle}</h3>
                                <p className="text-muted-foreground">
                                    {info.timing || company.officeTiming}
                                </p>
                            </div>
                        </div>

                        {/* States We Cover */}
                        <div className="mt-8 p-6 bg-secondary/50 rounded-xl">
                            <h3 className="text-lg font-bold mb-3">{info.statesTitle}</h3>
                            <div className="flex flex-wrap gap-2">
                                {company.states.map((state) => (
                                    <span key={state} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                                        {state}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div id="enquiry" tabIndex={-1} className={`scroll-mt-24 space-y-6 bg-card border rounded-xl p-8 shadow-sm ${enquiry ? "order-first lg:order-none" : ""}`}>
                        <div className="space-y-2 text-center lg:text-left">
                            <h2 className="text-2xl font-bold">{enquiry?.heading ?? form.title}</h2>
                            <p className="text-sm text-muted-foreground">{form.note}</p>
                        </div>

                        {submitStatus === 'success' ? (
                            <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                <CheckCircle className="h-16 w-16 text-green-500" />
                                <h3 className="text-xl font-bold text-green-600">{form.successTitle}</h3>
                                <p className="text-muted-foreground text-center">
                                    {form.successText}
                                </p>
                                <Button
                                    variant="outline"
                                    onClick={() => setSubmitStatus('idle')}
                                >
                                    {form.anotherLabel}
                                </Button>
                            </div>
                        ) : (
                            <form data-form="contact" className="space-y-4" onSubmit={handleSubmit}>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName">{form.firstNameLabel} <span className="text-red-500">*</span></Label>
                                        <Input id="firstName" name="firstName" placeholder={form.firstNamePlaceholder} required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">{form.phoneLabel} <span className="text-red-500">*</span></Label>
                                        <Input id="phone" name="phone" placeholder={form.phonePlaceholder} type="tel" required />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="lastName">{form.lastNameLabel} <span className="text-muted-foreground text-xs font-normal">{form.optionalLabel}</span></Label>
                                    <Input id="lastName" name="lastName" placeholder={form.lastNamePlaceholder} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">{form.emailLabel} <span className="text-muted-foreground text-xs font-normal">{form.optionalLabel}</span></Label>
                                    <Input id="email" name="email" placeholder={form.emailPlaceholder} type="email" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">{form.messageLabel} <span className="text-muted-foreground text-xs font-normal">{form.optionalLabel}</span></Label>
                                    <Textarea className="min-h-[120px]" id="message" name="message" placeholder={form.messagePlaceholder} />
                                </div>

                                {submitStatus === 'error' && (
                                    <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400">
                                        <AlertCircle className="h-5 w-5" />
                                        <span className="text-sm">{errorMessage}</span>
                                    </div>
                                )}

                                <Button
                                    className="w-full text-md font-bold"
                                    size="lg"
                                    type="submit"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            {form.sendingLabel}
                                        </>
                                    ) : (
                                        form.submitLabel
                                    )}
                                </Button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
