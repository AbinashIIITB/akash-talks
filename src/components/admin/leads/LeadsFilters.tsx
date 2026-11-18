'use client';

import { GraduationCap, Search, X } from 'lucide-react';
import { btnGhost, inputCls } from '@/components/admin/cms/ui';
import { SOURCE_LABEL, STATUSES, istDate, type Facets, type Filters } from './types';

const PRESETS: { label: string; range: () => [string, string] }[] = [
  { label: 'Today', range: () => [istDate(0), istDate(0)] },
  { label: 'Yesterday', range: () => [istDate(1), istDate(1)] },
  { label: 'Last 7 days', range: () => [istDate(6), istDate(0)] },
  { label: 'Last 30 days', range: () => [istDate(29), istDate(0)] },
  { label: 'This month', range: () => [`${istDate(0).slice(0, 8)}01`, istDate(0)] },
];

const small = 'rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs outline-none focus:border-adm-royal';

export function LeadsFilters({
  filters,
  facets,
  set,
  clear,
}: {
  filters: Filters;
  facets: Facets | undefined;
  set: (patch: Partial<Filters>) => void;
  clear: () => void;
}) {
  const active = Object.values(filters).some(Boolean);
  return (
    <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[minmax(0,1.8fr)_repeat(5,minmax(0,1fr))_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={filters.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Search name, phone, email, notes, caller…"
            aria-label="Search leads"
            className={`${inputCls} pl-10`}
          />
        </div>
        <div className="relative">
          <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={filters.college}
            onChange={(e) => set({ college: e.target.value })}
            placeholder="College…"
            aria-label="Filter by college"
            className={`${inputCls} pl-10`}
            list="lead-colleges-list"
          />
          <datalist id="lead-colleges-list">
            {(facets?.colleges ?? []).map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <select value={filters.status} onChange={(e) => set({ status: e.target.value })} aria-label="Filter by status" className={inputCls}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select value={filters.caller} onChange={(e) => set({ caller: e.target.value })} aria-label="Filter by caller" className={inputCls}>
          <option value="">All callers</option>
          <option value="unassigned">Unassigned</option>
          {(facets?.callers ?? []).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={filters.type} onChange={(e) => set({ type: e.target.value })} aria-label="Filter by type" className={inputCls}>
          <option value="">All types</option>
          {(facets?.types ?? []).map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select value={`${filters.source}|${filters.sheet}`} onChange={(e) => {
          const [source, sheet] = e.target.value.split('|');
          set({ source, sheet });
        }} aria-label="Filter by origin" className={inputCls}>
          <option value="|">Any origin</option>
          {(facets?.sources ?? []).map((s) => (
            <option key={s} value={`${s}|`}>
              From {SOURCE_LABEL[s] ?? s}
            </option>
          ))}
          <option value="|in">In Google Sheet</option>
          <option value="|missing">Never reached the sheet</option>
          <option value="|removed">Removed from the sheet</option>
        </select>
        <button type="button" className={btnGhost} disabled={!active} onClick={clear}>
          <X className="h-3.5 w-3.5" /> Clear
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-600">
        {PRESETS.map((p) => {
          const [from, to] = p.range();
          const on = filters.from === from && filters.to === to;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => set(on ? { from: '', to: '' } : { from, to })}
              className={`rounded-lg border px-3 py-1.5 font-medium transition-colors ${on ? 'border-adm-royal bg-adm-royal text-white' : 'border-gray-200 bg-white hover:border-adm-royal'}`}
            >
              {p.label}
            </button>
          );
        })}
        <span className="ml-2 text-gray-400">From</span>
        <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => set({ from: e.target.value })} aria-label="From date" className={small} />
        <span className="text-gray-400">to</span>
        <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => set({ to: e.target.value })} aria-label="To date" className={small} />
      </div>
    </div>
  );
}
