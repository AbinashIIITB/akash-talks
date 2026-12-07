import { NextResponse } from 'next/server';
import { cmsErrorResponse, CMS_TABLE_MISSING_MESSAGE } from '@/lib/cms/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  LEAD_STATUSES,
  deleteLeads,
  exportLeads,
  leadFacets,
  leadStats,
  scopedStatusCounts,
  type LeadActor,
  leadsToCsv,
  listLeads,
  updateLead,
  updateLeads,
  type LeadPatch,
} from '@/lib/cms/leads-store';
import { leadsError } from '@/lib/leads/errors';
import { guardLeads, readJson } from '@/lib/leads/guard';
import type { Principal } from '@/lib/auth';
import { listUsers } from '@/lib/team/users-store';

/** Active team members who work leads, so they can be picked as callers before they have any. */
async function teamCallers(): Promise<string[]> {
  try {
    return (await listUsers()).filter((u) => u.active && u.role !== 'editor').map((u) => u.name);
  } catch {
    return [];
  }
}

/** Team members limited to "assigned" leads only ever see leads whose caller is their name. */
function scopeOf(p: Principal): string | undefined {
  return p.role !== 'owner' && p.leadsScope === 'assigned' ? p.name : undefined;
}

const actorOf = (p: Principal): LeadActor => ({ name: p.name, scopeCaller: scopeOf(p) });

export const dynamic = 'force-dynamic';

function filtersFrom(sp: URLSearchParams) {
  const get = (k: string) => sp.get(k) ?? '';
  return {
    q: get('q'),
    type: get('type'),
    status: get('status'),
    college: get('college'),
    caller: get('caller'),
    source: get('source'),
    sheet: get('sheet'),
    from: get('from'),
    to: get('to'),
    page: Number(sp.get('page') ?? 1),
    size: Number(sp.get('size') ?? 25),
  };
}

// GET ?q=&type=&status=&college=&caller=&source=&sheet=in|missing|removed&from=&to=&page=&size=
//   -> { items, total, facets, stats, statuses, dbConnected }
// GET ?format=csv (same filters) -> text/csv download
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const csv = sp.get('format') === 'csv';
  const { principal, denied } = await guardLeads(csv ? 'leads:admin' : 'leads');
  if (denied) return denied;
  const scope = scopeOf(principal);
  const filters = { ...filtersFrom(sp), ...(scope ? { caller: scope } : {}) };

  if (csv) {
    if (!isSupabaseConfigured) return NextResponse.json({ error: CMS_TABLE_MISSING_MESSAGE }, { status: 503 });
    try {
      const csv = leadsToCsv(await exportLeads(filters));
      const stamp = new Date().toISOString().slice(0, 10);
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="akashtalks-leads-${stamp}.csv"`,
          'Cache-Control': 'no-store',
        },
      });
    } catch (err) {
      return cmsErrorResponse(leadsError(err));
    }
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json({ items: [], total: 0, statuses: LEAD_STATUSES, dbConnected: false, warning: CMS_TABLE_MISSING_MESSAGE });
  }
  try {
    const [list, facets, stats, scopedCounts, team] = await Promise.all([
      listLeads(filters),
      leadFacets(),
      leadStats(scope),
      scope ? scopedStatusCounts(scope) : Promise.resolve(null),
      scope ? Promise.resolve([]) : teamCallers(),
    ]);
    const me = { name: principal.name, role: principal.role, scope: scope ? 'assigned' : 'all', canAdmin: principal.role === 'owner' };
    const shownFacets = scope
      ? { ...facets, callers: [scope], statusCounts: scopedCounts ?? {} }
      : { ...facets, callers: [...new Set([...team, ...facets.callers])] };
    return NextResponse.json({ ...list, facets: shownFacets, stats, me, statuses: LEAD_STATUSES, dbConnected: true });
  } catch (err) {
    const e = leadsError(err);
    if (e.code === 'table_missing') {
      return NextResponse.json({ items: [], total: 0, statuses: LEAD_STATUSES, dbConnected: false, warning: e.message });
    }
    return cmsErrorResponse(e);
  }
}

// PATCH { id, status?, notes?, caller?, btechQualification? } -> { ok, lead }
// PATCH { ids: string[], status?, caller? } -> { ok, updated }
export async function PATCH(req: Request) {
  const { principal, denied } = await guardLeads();
  if (denied) return denied;
  const body = await readJson<{ id: unknown; ids: unknown } & LeadPatch>(req);
  const patch: LeadPatch = { status: body.status, notes: body.notes, caller: body.caller, btechQualification: body.btechQualification, mbaQualification: body.mbaQualification };
  try {
    if (Array.isArray(body.ids)) {
      const ids = body.ids.filter((x): x is string => typeof x === 'string');
      return NextResponse.json({ ok: true, updated: await updateLeads(ids, patch, actorOf(principal)) });
    }
    if (typeof body.id !== 'string' || !body.id) return NextResponse.json({ error: 'id is required' }, { status: 400 });
    return NextResponse.json({ ok: true, lead: await updateLead(body.id, patch, actorOf(principal)) });
  } catch (err) {
    return cmsErrorResponse(leadsError(err));
  }
}

// DELETE ?id=<uuid>  or body { ids: string[] } -> { ok, deleted }
export async function DELETE(req: Request) {
  const denied = (await guardLeads('leads:admin')).denied;
  if (denied) return denied;
  const one = new URL(req.url).searchParams.get('id');
  const body = one ? {} : await readJson<{ ids: unknown }>(req);
  const ids = one ? [one] : Array.isArray(body.ids) ? body.ids.filter((x): x is string => typeof x === 'string') : [];
  if (ids.length === 0) return NextResponse.json({ error: 'id is required' }, { status: 400 });
  try {
    return NextResponse.json({ ok: true, deleted: await deleteLeads(ids) });
  } catch (err) {
    return cmsErrorResponse(leadsError(err));
  }
}
