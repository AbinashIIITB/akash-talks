-- =====================================================================================
-- AkashTalks leads: Google Sheet sync (run AFTER akashtalks_cms.sql).
-- Supabase -> SQL Editor -> New query -> paste -> Run. Idempotent: safe to re-run.
--
-- The Google Sheet is the source of truth. Every sheet row becomes one lead, matched on
-- `sync_key` (phone + submitted time) so re-syncing never creates duplicates.
-- =====================================================================================

-- ------------------------------------------------------------------ new lead columns
alter table public.leads add column if not exists caller             text;
alter table public.leads add column if not exists source             text not null default 'website';
alter table public.leads add column if not exists sync_key           text;
alter table public.leads add column if not exists sheet_tab          text;
alter table public.leads add column if not exists sheet_row          integer;
alter table public.leads add column if not exists sheet_hash         text;
alter table public.leads add column if not exists sheet_data         jsonb;
alter table public.leads add column if not exists in_sheet           boolean;
alter table public.leads add column if not exists last_synced_at     timestamptz;
alter table public.leads add column if not exists pushed_to_sheet_at timestamptz;
alter table public.leads add column if not exists updated_at         timestamptz not null default now();
alter table public.leads add column if not exists phone_norm         text
  generated always as (right(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 10)) stored;

-- Caller used to live in utm.caller_name: move it to its own column.
update public.leads
   set caller = nullif(trim(utm->>'caller_name'), '')
 where caller is null and utm ? 'caller_name';

-- Plain (not partial) so upserts can target it; NULLs never collide.
drop index if exists public.leads_sync_key_uidx;
create unique index leads_sync_key_uidx on public.leads (sync_key);
create index if not exists leads_phone_norm_idx on public.leads (phone_norm);
create index if not exists leads_caller_idx     on public.leads (caller);
create index if not exists leads_source_idx     on public.leads (source);
create index if not exists leads_in_sheet_idx   on public.leads (in_sheet);

-- updated_at on every change
create or replace function public.leads_touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists leads_touch_updated_at on public.leads;
create trigger leads_touch_updated_at before update on public.leads
  for each row execute function public.leads_touch_updated_at();

-- ------------------------------------------------------------------ sync run log (also used as a lock)
create table if not exists public.lead_sync_runs (
  id           bigserial primary key,
  started_at   timestamptz not null default now(),
  finished_at  timestamptz,
  trigger      text,                      -- manual | auto | cron | import
  source       text,                      -- service-account | apps-script | public-csv | csv-file
  status       text not null default 'running' check (status in ('running', 'ok', 'error')),
  rows_read    integer not null default 0,
  inserted     integer not null default 0,
  updated      integer not null default 0,
  linked       integer not null default 0, -- website leads matched to their sheet row
  unchanged    integer not null default 0,
  skipped      integer not null default 0, -- rows without a usable phone number
  missing      integer not null default 0, -- leads in the admin that are not in the sheet
  message      text
);
create index if not exists lead_sync_runs_started_idx on public.lead_sync_runs (started_at desc);

-- ------------------------------------------------------------------ filter facets (distinct values + counts)
create or replace view public.lead_facets with (security_invoker = true) as
  select 'type'::text as facet, lead_type as value, count(*)::int as n from public.leads where coalesce(lead_type, '') <> '' group by lead_type
  union all
  select 'college', interested_college, count(*)::int from public.leads where coalesce(interested_college, '') <> '' group by interested_college
  union all
  select 'caller', caller, count(*)::int from public.leads where coalesce(caller, '') <> '' group by caller
  union all
  select 'status', status, count(*)::int from public.leads group by status
  union all
  select 'source', source, count(*)::int from public.leads group by source;

-- ------------------------------------------------------------------ security: server (service role) only
alter table public.lead_sync_runs enable row level security;
grant all on table public.lead_sync_runs to service_role;
grant usage, select on sequence public.lead_sync_runs_id_seq to service_role;
grant select on public.lead_facets to service_role;
revoke all on table public.lead_sync_runs from anon, authenticated;
revoke all on public.lead_facets from anon, authenticated;

notify pgrst, 'reload schema';
