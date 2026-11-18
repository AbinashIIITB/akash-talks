'use client';

import { STATUSES, STATUS_STYLE, istDate, type Filters, type ListResponse } from './types';

function Card({ label, value, hint, active, onClick }: { label: string; value: number; hint?: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border bg-white p-4 text-left shadow-xs transition-colors hover:border-adm-royal ${active ? 'border-adm-royal ring-2 ring-adm-royal/20' : 'border-gray-200'}`}
    >
      <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">{label}</span>
      <span className="mt-1 block font-adm-display text-2xl font-bold text-adm-navy">{value.toLocaleString('en-IN')}</span>
      {hint && <span className="block text-[11px] text-gray-400">{hint}</span>}
    </button>
  );
}

/** Headline numbers and status counts; each one applies its filter. */
export function LeadsOverview({ data, filters, apply }: { data: ListResponse | null; filters: Filters; apply: (patch: Partial<Filters>) => void }) {
  const s = data?.stats;
  const counts = data?.facets?.statusCounts ?? {};
  if (!s) return null;
  const today = istDate(0);
  const weekStart = istDate(6);
  const isToday = filters.from === today && filters.to === today;
  const isWeek = filters.from === weekStart && filters.to === today;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Card label="All leads" value={s.total} onClick={() => apply({ from: '', to: '', caller: '', sheet: '' })} />
        <Card label="Today" value={s.today} active={isToday} onClick={() => apply(isToday ? { from: '', to: '' } : { from: today, to: today })} />
        <Card label="Last 7 days" value={s.week} active={isWeek} onClick={() => apply(isWeek ? { from: '', to: '' } : { from: weekStart, to: today })} />
        <Card
          label="Unassigned"
          value={s.unassigned}
          hint="open leads with no caller"
          active={filters.caller === 'unassigned'}
          onClick={() => apply({ caller: filters.caller === 'unassigned' ? '' : 'unassigned' })}
        />
        <Card
          label="Not in sheet"
          value={s.missing + s.removed}
          hint={s.removed ? `${s.missing} never reached · ${s.removed} removed` : 'website leads the sheet never got'}
          active={filters.sheet === 'missing' || filters.sheet === 'removed'}
          onClick={() => apply({ sheet: filters.sheet === 'missing' ? '' : 'missing' })}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((st) => {
          const active = filters.status === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => apply({ status: active ? '' : st })}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLE[st]} ${active ? 'ring-2 ring-adm-royal/40' : 'opacity-90 hover:opacity-100'}`}
            >
              {st}
              <span className="rounded-full bg-white/70 px-1.5 text-[10px]">{(counts[st] ?? 0).toLocaleString('en-IN')}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
