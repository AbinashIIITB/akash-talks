'use client';

import { CloudOff, GraduationCap, MessageSquare, Phone, Share2, Sheet, Trash2, User } from 'lucide-react';
import { btnGhost } from '@/components/admin/cms/ui';
import { SOURCE_LABEL, STATUSES, STATUS_STYLE, fmtDate, waLink, type Lead, type Status } from './types';

function SheetBadge({ lead }: { lead: Lead }) {
  if (lead.in_sheet === true) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700" title={lead.sheet_tab ? `${lead.sheet_tab}, row ${lead.sheet_row}` : 'In Google Sheet'}>
        <Sheet className="h-3 w-3" /> In sheet
      </span>
    );
  }
  if (lead.in_sheet === false) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
        <CloudOff className="h-3 w-3" /> {lead.sync_key ? 'Removed from sheet' : 'Not in sheet'}
      </span>
    );
  }
  return null;
}

export function LeadsTable({
  items,
  selected,
  toggle,
  toggleAll,
  onOpen,
  onStatus,
  onShare,
  onDelete,
}: {
  items: Lead[];
  selected: Set<string>;
  toggle: (id: string) => void;
  toggleAll: () => void;
  onOpen: (lead: Lead) => void;
  onStatus: (lead: Lead, status: Status) => void;
  onShare: (lead: Lead) => void;
  onDelete?: (lead: Lead) => void;
}) {
  const allOn = items.length > 0 && items.every((l) => selected.has(l.id));
  return (
    <table className="w-full min-w-[1040px] text-left text-sm">
      <thead className="border-b border-gray-100 bg-gray-50/70 text-[11px] font-bold uppercase tracking-wider text-gray-500">
        <tr>
          <th className="w-10 px-4 py-3">
            <input type="checkbox" checked={allOn} onChange={toggleAll} aria-label="Select all on this page" className="h-4 w-4 accent-adm-royal" />
          </th>
          <th className="px-3 py-3">Student</th>
          <th className="px-3 py-3">College</th>
          <th className="px-3 py-3">Type / origin</th>
          <th className="px-3 py-3">Caller</th>
          <th className="px-3 py-3">Received</th>
          <th className="px-3 py-3">Status</th>
          <th className="px-3 py-3 text-right">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {items.map((lead) => (
          <tr key={lead.id} className={`transition-colors hover:bg-adm-ice/40 ${selected.has(lead.id) ? 'bg-adm-ice/60' : ''}`}>
            <td className="px-4 py-3">
              <input
                type="checkbox"
                checked={selected.has(lead.id)}
                onChange={() => toggle(lead.id)}
                aria-label={`Select ${lead.full_name || 'lead'}`}
                className="h-4 w-4 accent-adm-royal"
              />
            </td>
            <td className="px-3 py-3">
              <button type="button" onClick={() => onOpen(lead)} className="rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40">
                <span className="block font-semibold text-adm-navy">{lead.full_name || 'Unnamed'}</span>
                <span className="block text-xs text-gray-500">
                  {lead.phone}
                  {(lead.phone ?? '').replace(/\D/g, '').length < 10 && (
                    <span className="ml-1.5 rounded bg-amber-100 px-1 py-px text-[10px] font-semibold text-amber-800">check number</span>
                  )}
                </span>
                {lead.notes && <span className="block max-w-[220px] truncate text-[11px] italic text-gray-400" title={lead.notes}>{lead.notes}</span>}
              </button>
            </td>
            <td className="max-w-[200px] truncate px-3 py-3 text-xs font-medium text-gray-700" title={lead.interested_college || ''}>
              {lead.interested_college ? (
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 shrink-0 text-adm-royal" />
                  {lead.interested_college}
                </span>
              ) : (
                '-'
              )}
            </td>
            <td className="px-3 py-3 text-xs text-gray-600">
              <span className="block">{lead.lead_type || '-'}</span>
              <span className="flex items-center gap-2 text-[10px] text-gray-400">
                {SOURCE_LABEL[lead.source ?? ''] ?? lead.source}
                <SheetBadge lead={lead} />
              </span>
            </td>
            <td className="px-3 py-3">
              <button
                type="button"
                onClick={() => onOpen(lead)}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  lead.caller ? 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100' : 'border-dashed border-gray-200 bg-gray-50 text-gray-400 hover:text-gray-600'
                }`}
              >
                <User className="h-3 w-3" />
                {lead.caller || '+ Assign'}
              </button>
            </td>
            <td className="whitespace-nowrap px-3 py-3 text-xs text-gray-500">{fmtDate(lead.created_at)}</td>
            <td className="px-3 py-3">
              <select
                value={lead.status}
                onChange={(e) => onStatus(lead, e.target.value as Status)}
                aria-label={`Status for ${lead.full_name || 'lead'}`}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40 ${STATUS_STYLE[lead.status] ?? STATUS_STYLE.New}`}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </td>
            <td className="px-3 py-3 text-right">
              <div className="inline-flex items-center gap-1">
                {lead.phone && (
                  <>
                    <a href={`tel:${lead.phone}`} className="rounded-lg border border-gray-200 bg-white p-1.5 text-gray-600 hover:border-adm-royal hover:text-adm-royal" title={`Call ${lead.phone}`}>
                      <Phone className="h-3.5 w-3.5" />
                    </a>
                    <a href={waLink(lead.phone)} target="_blank" rel="noreferrer" className="rounded-lg border border-gray-200 bg-white p-1.5 text-gray-600 hover:border-emerald-200 hover:text-emerald-600" title="WhatsApp">
                      <MessageSquare className="h-3.5 w-3.5" />
                    </a>
                  </>
                )}
                <button type="button" onClick={() => onShare(lead)} className="rounded-lg border border-gray-200 bg-white p-1.5 text-gray-600 hover:border-sky-200 hover:text-sky-600" title="Share lead">
                  <Share2 className="h-3.5 w-3.5" />
                </button>
                <button type="button" className={btnGhost} onClick={() => onOpen(lead)}>
                  Details
                </button>
                {onDelete && (
                  <button
                    type="button"
                    aria-label={`Delete ${lead.full_name || 'lead'}`}
                    className="rounded-lg border border-gray-200 bg-white p-1.5 text-gray-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    onClick={() => onDelete(lead)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
