'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { CloudUpload, GraduationCap, Link2, Loader2, MessageSquare, Phone, Share2, Sheet, Trash2, UserCheck, X } from 'lucide-react';
import { btnGhost, btnPrimary, inputCls } from '@/components/admin/cms/ui';
import { BTECH_QUALIFICATION_LABELS, isBTechQualification } from '@/lib/leads/qualification';
import { SOURCE_LABEL, STATUSES, fmtDate, waLink, type Lead, type LeadEdits, type Status } from './types';

function Detail({ label, icon, children }: { label: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <span className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500">
        {icon} {label}
      </span>
      <div className="text-adm-text">{children}</div>
    </div>
  );
}

type DrawerProps = {
  lead: Lead | null;
  callers: string[];
  onClose: () => void;
  onStatus: (lead: Lead, status: Status) => void;
  onSave: (lead: Lead, patch: LeadEdits) => Promise<boolean>;
  onPushToSheet?: (lead: Lead) => void;
  onShare: (lead: Lead) => void;
  onDelete?: (lead: Lead) => void;
};

/** Remounts per lead so the editable fields start from that lead's values. */
export function LeadDrawer(props: DrawerProps) {
  if (!props.lead) return null;
  return <DrawerBody key={props.lead.id} {...props} lead={props.lead} />;
}

function DrawerBody({
  lead,
  callers,
  onClose,
  onStatus,
  onSave,
  onPushToSheet,
  onShare,
  onDelete,
}: DrawerProps & { lead: Lead }) {
  const [notes, setNotes] = useState(lead.notes ?? '');
  const [caller, setCaller] = useState(lead.caller ?? '');
  const [qualification, setQualification] = useState(lead.btech_qualification ?? null);
  const [mbaQualification, setMbaQualification] = useState(lead.mba_qualification ?? null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const qualificationChanged = qualification !== (lead.btech_qualification ?? null);
  const mbaQualificationChanged = mbaQualification !== (lead.mba_qualification ?? null);
  const dirty = notes !== (lead.notes ?? '') || caller.trim() !== (lead.caller ?? '') || qualificationChanged || mbaQualificationChanged;
  const utm = Object.entries(lead.utm ?? {}).filter(([k]) => k !== 'caller_name');
  const cells = Object.entries(lead.sheet_data?.cells ?? {});

  async function save() {
    setSaving(true);
    const patch: LeadEdits = {};
    if (notes !== (lead.notes ?? '')) patch.notes = notes;
    if (caller.trim() !== (lead.caller ?? '')) patch.caller = caller.trim();
    if (qualificationChanged) patch.btechQualification = qualification;
    if (mbaQualificationChanged) patch.mbaQualification = mbaQualification;
    await onSave(lead, patch);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-[90] flex justify-end bg-adm-navy/40 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside role="dialog" aria-modal="true" aria-label="Lead details" className="flex h-full w-full max-w-lg flex-col bg-white font-adm-sans shadow-2xl">
        <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-adm-display text-lg font-bold text-adm-navy">{lead.full_name || 'Unnamed lead'}</h2>
            <p className="text-xs text-gray-500">
              {lead.lead_type || 'Lead'} · {fmtDate(lead.created_at)} · {SOURCE_LABEL[lead.source ?? ''] ?? lead.source}
            </p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-lg p-1.5 text-gray-500 outline-none hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-adm-royal/40">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 text-sm">
          <div className="flex flex-wrap gap-2">
            {lead.phone && (
              <a href={`tel:${lead.phone}`} className={btnGhost}>
                <Phone className="h-3.5 w-3.5" /> Call {lead.phone}
              </a>
            )}
            {lead.phone && (
              <a href={waLink(lead.phone)} target="_blank" rel="noreferrer" className={btnGhost}>
                <MessageSquare className="h-3.5 w-3.5 text-emerald-600" /> WhatsApp
              </a>
            )}
            <button type="button" onClick={() => onShare(lead)} className={btnGhost}>
              <Share2 className="h-3.5 w-3.5 text-sky-600" /> Share
            </button>
            {!lead.sync_key && onPushToSheet && (
              <button type="button" onClick={() => onPushToSheet(lead)} className={btnGhost} title="Append this lead to the Google Sheet">
                <CloudUpload className="h-3.5 w-3.5 text-emerald-600" /> Add to sheet
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-gray-500">Status</span>
              <select value={lead.status} onChange={(e) => onStatus(lead, e.target.value as Status)} className={inputCls}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs text-gray-600">Use Admitted after verifying enrolment. Record the institution, programme and confirmation date in Notes.</span>
            </label>
            <label className="block">
              <span className="mb-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-gray-500">
                <UserCheck className="h-3.5 w-3.5 text-purple-600" /> Caller
              </span>
              <input value={caller} onChange={(e) => setCaller(e.target.value)} placeholder="Unassigned" className={inputCls} list="drawer-callers" maxLength={200} />
              <datalist id="drawer-callers">
                {callers.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
          </div>
          {callers.length > 0 && (
            <div className="-mt-3 flex flex-wrap gap-1">
              {callers.slice(0, 12).map((c) => (
                <button key={c} type="button" onClick={() => setCaller(c)} className="rounded-full border border-purple-200 bg-white px-2 py-0.5 text-[10px] text-purple-700 hover:bg-purple-100">
                  {c}
                </button>
              ))}
            </div>
          )}

          {lead.btech_qualification !== undefined && (
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-gray-500">IEM B.Tech enquiry review</span>
              <select value={qualification ?? ''} onChange={(e) => {
                const value = e.target.value;
                setQualification(isBTechQualification(value) ? value : null);
              }} className={inputCls}>
                <option value="">Not reviewed</option>
                {Object.entries(BTECH_QUALIFICATION_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <span className="mt-1 block text-xs text-gray-500">Mark qualified after confirming a unique, reachable enquiry from a West Bengal Class 12 student, dropper or their guardian seeking first-year IEM B.Tech counselling. Record the intake and call outcome in notes.</span>
            </label>
          )}

          {lead.mba_qualification !== undefined && (
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-gray-500">IEM MBA enquiry review</span>
              <select value={mbaQualification ?? ''} onChange={(e) => {
                const value = e.target.value;
                setMbaQualification(isBTechQualification(value) ? value : null);
              }} className={inputCls}>
                <option value="">Not reviewed</option>
                {Object.entries(BTECH_QUALIFICATION_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{value === 'qualified' ? 'Qualified for IEM MBA counselling' : label}</option>
                ))}
              </select>
              <span className="mt-1 block text-xs text-gray-500">Confirm a unique, reachable enquiry from West Bengal about IEM MBA counselling for the target intake.</span>
            </label>
          )}

          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-gray-500">Call / follow-up notes</span>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} maxLength={5000} placeholder="Call outcome, follow-up date, remarks…" className={inputCls} />
          </label>

          {lead.email && (
            <Detail label="Email">
              <a href={`mailto:${lead.email}`} className="text-adm-royal hover:underline">
                {lead.email}
              </a>
            </Detail>
          )}
          {lead.interested_college && (
            <Detail icon={<GraduationCap className="h-3.5 w-3.5" />} label="Interested college">
              <p className="font-semibold text-adm-navy">{lead.interested_college}</p>
            </Detail>
          )}
          {lead.message && (
            <Detail icon={<MessageSquare className="h-3.5 w-3.5" />} label="Message">
              <p className="whitespace-pre-wrap">{lead.message}</p>
            </Detail>
          )}
          {lead.source_page && (
            <Detail icon={<Link2 className="h-3.5 w-3.5" />} label="Came from">
              <span className="font-mono text-xs text-gray-600">{lead.source_page}</span>
            </Detail>
          )}
          {utm.length > 0 && (
            <Detail label="Campaign">
              <ul className="space-y-0.5 text-xs text-gray-600">
                {utm.map(([k, v]) => (
                  <li key={k}>
                    <span className="font-semibold">{k}</span>: {String(v)}
                  </li>
                ))}
              </ul>
            </Detail>
          )}

          <Detail
            icon={<Sheet className="h-3.5 w-3.5 text-emerald-600" />}
            label={lead.sheet_tab ? `Google Sheet row (${lead.sheet_tab}, row ${lead.sheet_row})` : 'Google Sheet row'}
          >
            {cells.length > 0 ? (
              <dl className="divide-y divide-gray-100 rounded-xl border border-gray-200 text-xs">
                {cells.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-3 py-1.5">
                    <dt className="font-semibold text-gray-500">{k}</dt>
                    <dd className="whitespace-pre-wrap break-words text-gray-800">{v}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-xs text-gray-500">
                {lead.in_sheet === false ? 'This lead is not in the Google Sheet.' : 'Not matched to a sheet row yet. It will be on the next sync.'}
              </p>
            )}
            {lead.in_sheet === false && lead.sync_key && <p className="mt-1 text-xs font-semibold text-amber-700">This row was removed from the sheet after it was synced.</p>}
            {lead.last_synced_at && <p className="mt-1 text-[11px] text-gray-400">Last synced {fmtDate(lead.last_synced_at)}</p>}
            {lead.updated_by && onDelete && <p className="mt-1 text-[11px] text-gray-400">Last changed by {lead.updated_by}</p>}
          </Detail>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-gray-100 px-5 py-4">
          {onDelete ? (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 outline-none hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-300"
              onClick={() => onDelete(lead)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          ) : (
            <span className="text-[11px] text-gray-400">{lead.updated_by ? `Last changed by ${lead.updated_by}` : ''}</span>
          )}
          <button type="button" className={btnPrimary} disabled={!dirty || saving} onClick={save}>
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save changes
          </button>
        </div>
      </aside>
    </div>
  );
}
