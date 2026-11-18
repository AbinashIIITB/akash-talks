'use client';

import { useState } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { btnGhost, inputCls } from '@/components/admin/cms/ui';
import { STATUSES, type Status } from './types';

/** Actions for the selected rows: status, caller, delete. */
export function BulkBar({
  count,
  callers,
  busy,
  onStatus,
  onCaller,
  onDelete,
  onClear,
}: {
  count: number;
  callers: string[];
  busy: boolean;
  onStatus: (s: Status) => void;
  onCaller: (c: string) => void;
  onDelete?: () => void;
  onClear: () => void;
}) {
  const [caller, setCaller] = useState('');
  if (count === 0) return null;
  return (
    <div className="sticky top-2 z-20 flex flex-wrap items-center gap-2 rounded-2xl border border-adm-royal/30 bg-adm-navy px-4 py-2.5 text-xs text-white shadow-lg">
      <span className="font-bold">{count} selected</span>
      {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      <select
        value=""
        disabled={busy}
        onChange={(e) => e.target.value && onStatus(e.target.value as Status)}
        className={`${inputCls} !w-auto !py-1.5 text-xs text-adm-navy`}
        aria-label="Set status for selected"
      >
        <option value="">Set status…</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <form
        className="flex items-center gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          onCaller(caller.trim());
          setCaller('');
        }}
      >
        <input
          value={caller}
          onChange={(e) => setCaller(e.target.value)}
          placeholder="Assign caller…"
          list="bulk-callers"
          className={`${inputCls} !w-40 !py-1.5 text-xs text-adm-navy`}
          aria-label="Caller for selected"
        />
        <datalist id="bulk-callers">
          {callers.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <button type="submit" disabled={busy} className="rounded-lg bg-white/15 px-2.5 py-1.5 font-bold hover:bg-white/25 disabled:opacity-50">
          Assign
        </button>
      </form>
      {onDelete && (
        <button type="button" disabled={busy} onClick={onDelete} className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 font-bold hover:bg-red-700 disabled:opacity-50">
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      )}
      <button type="button" onClick={onClear} className={`${btnGhost} ml-auto !border-white/20 !bg-transparent !text-white hover:!bg-white/10`}>
        <X className="h-3.5 w-3.5" /> Clear selection
      </button>
    </div>
  );
}
