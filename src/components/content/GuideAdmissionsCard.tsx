'use client';

import React from 'react';
import Link from 'next/link';
import { PhoneCall, ArrowUpRight, ShieldCheck, GraduationCap, Award, HelpCircle } from 'lucide-react';
import { useCounsellingDialog } from '@/components/providers/CounsellingDialogProvider';

interface Props {
  guidePath: string;
  isIemjee?: boolean;
  isIemcet?: boolean;
  isCampusGuide?: boolean;
}

export function GuideAdmissionsCard({ guidePath, isIemjee, isIemcet }: Props) {
  const { openDialog } = useCounsellingDialog();
  const isOverview = guidePath === '/iem/exams/iemjee';

  return (
    <div className="my-10 overflow-hidden rounded-2xl border border-adm-royal/20 bg-gradient-to-br from-slate-900 via-adm-navy to-slate-900 text-white shadow-xl">
      <div className="p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 text-xs font-medium text-adm-gold">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-adm-gold" />
            Independent counselling from Akash Talks
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1 font-semibold text-white">
            2027-2028 Session
          </span>
        </div>

        <div className="mt-5">
          <h3 className="font-adm-display text-xl font-bold tracking-tight text-white md:text-2xl">
            {isIemjee
              ? 'Targeting IEM Salt Lake or UEM Kolkata for B.Tech?'
              : isIemcet
              ? 'Aiming for BCA, BBA or MCA at IEM / UEM?'
              : 'Need Verified Admission Guidance for IEM or UEM?'}
          </h3>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-2xl">
            Compare programmes, campuses and published fees. Bring your questions about eligibility and the official application process.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-slate-200">
            <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 border border-white/5">
              <GraduationCap className="h-4 w-4 text-adm-gold shrink-0" />
              <span>IEM Salt Lake and UEM New Town</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 border border-white/5">
              <Award className="h-4 w-4 text-adm-gold shrink-0" />
              <span>Entrance exams and eligibility</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 border border-white/5">
              <HelpCircle className="h-4 w-4 text-adm-gold shrink-0" />
              <span>What to confirm before paying</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => openDialog(guidePath)}
            data-counselling-context={guidePath}
            className="inline-flex items-center gap-2 rounded-xl bg-adm-gold px-5 py-3 text-sm font-bold text-adm-navy shadow-md transition hover:bg-amber-400 active:scale-95"
          >
            <PhoneCall className="h-4 w-4" />
            Talk to a Senior Counsellor
          </button>
          <Link
            href="/iem/salt-lake/fees"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            Check IEM’s published fees <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href={isOverview ? '/guides/iem-exam-counselling' : '/iem/exams/iemjee'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/15"
          >
            {isOverview ? 'IEMJEE counselling steps' : 'IEM B.Tech admission route'} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          Admissions decisions and offers come from the institution.
        </p>
      </div>
    </div>
  );
}
