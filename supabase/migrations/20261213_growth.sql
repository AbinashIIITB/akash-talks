-- Private daily rollups and short, atomic leases. Apply once before enabling.
create table if not exists public.growth_snapshots (
  day date primary key, report jsonb not null, updated_at timestamptz not null default now()
);
create table if not exists public.growth_locks (
  name text primary key, token uuid not null, expires timestamptz not null
);
alter table public.growth_snapshots enable row level security;
alter table public.growth_locks enable row level security;
revoke all on public.growth_snapshots,public.growth_locks from public,anon,authenticated;
grant select,insert,update,delete on public.growth_snapshots,public.growth_locks to service_role;
create or replace function public.claim_growth_lock(lock_name text, owner_id uuid)
returns boolean language sql set search_path = '' as $$
  with claimed as (
    insert into public.growth_locks(name,token,expires)
    values(lock_name,owner_id,now()+interval '10 minutes')
    on conflict(name) do update set token=excluded.token, expires=excluded.expires
    where public.growth_locks.expires < now() returning 1
  ) select exists(select from claimed);
$$;
revoke all on function public.claim_growth_lock(text,uuid) from public,anon,authenticated;
grant execute on function public.claim_growth_lock(text,uuid) to service_role;
-- Record only staff-verified IEM enrolments. Leads retain ownership of personal data.
alter table public.leads add column if not exists iem_enrolment_verified_at timestamptz;
