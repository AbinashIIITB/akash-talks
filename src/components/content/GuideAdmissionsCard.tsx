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

  return (
    <div className="my-10 overflow-hidden rounded-2xl border border-adm-royal/20 bg-gradient-to-br from-slate-900 via-adm-navy to-slate-900 text-white shadow-xl">
      <div className="p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 text-xs font-medium text-adm-gold">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-adm-gold" />
            Official Akash Talks Admissions Desk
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
            Get personalized guidance on branch-wise cutoffs (CSE, IT, AIML), actual 4-year fee packages with Gurukul hostel, and direct admission management quota availability from senior education counsellors.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-slate-200">
            <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 border border-white/5">
              <GraduationCap className="h-4 w-4 text-adm-gold shrink-0" />
              <span>IEM Salt Lake vs UEM Newtown Compare</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 border border-white/5">
              <Award className="h-4 w-4 text-adm-gold shrink-0" />
              <span>WBJEE & IEMJEE Cutoff Predictions</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 border border-white/5">
              <HelpCircle className="h-4 w-4 text-adm-gold shrink-0" />
              <span>Direct Management Quota Rules</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={openDialog}
            data-counselling-context={guidePath}
            className="inline-flex items-center gap-2 rounded-xl bg-adm-gold px-5 py-3 text-sm font-bold text-adm-navy shadow-md transition hover:bg-amber-400 active:scale-95"
          >
            <PhoneCall className="h-4 w-4" />
            Talk to a Senior Counsellor
          </button>
          <Link
            href="/iem/fees"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            View 2027 Fee Structure <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/iem/direct-admission"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/15"
          >
            Direct Admission Process <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          ✓ 100% Free Guidance &bull; Strict Anti-Donation Policy &bull; Over 10,000+ Students Guided
        </p>
      </div>
    </div>
  );
}
