-- =====================================================================================
-- AkashTalks: per-person admin accounts, rate limiting, upload limits.
-- Run AFTER 20261118_leads_sheet_sync.sql. Supabase -> SQL Editor -> paste -> Run. Safe to re-run.
-- =====================================================================================

-- ------------------------------------------------------------------ team accounts
-- role:        owner  = everything, incl. the Team page
--              editor = website content only
--              leads  = Leads page only
-- leads_scope: all | assigned (sees only leads whose caller = this person's name)
-- Passwords are scrypt hashes. Invites are single-use: only a SHA-256 of the token is stored.
create table if not exists public.admin_users (
  id                 uuid primary key default gen_random_uuid(),
  email              text not null,
  name               text not null,
  role               text not null check (role in ('owner', 'editor', 'leads')),
  leads_scope        text not null default 'all' check (leads_scope in ('all', 'assigned')),
  password_hash      text,
  invite_token_hash  text,
  invite_expires_at  timestamptz,
  active             boolean not null default true,
  session_version    integer not null default 1,
  last_login_at      timestamptz,
  created_at         timestamptz not null default now(),
  created_by         text
);
create unique index if not exists admin_users_email_uidx on public.admin_users (lower(email));
create unique index if not exists admin_users_invite_uidx on public.admin_users (invite_token_hash) where invite_token_hash is not null;

-- Who last changed a lead (name of the team member).
alter table public.leads add column if not exists updated_by text;

-- ------------------------------------------------------------------ rate limiting (fixed window, atomic)
create table if not exists public.rate_limits (
  key           text primary key,
  window_start  timestamptz not null default now(),
  hits          integer not null default 0
);

-- Returns true when the call is allowed. One row per key; the window resets after p_window_seconds.
create or replace function public.rate_limit_hit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits         = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
        window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into v_hits;
  return v_hits <= p_limit;
end $$;

-- Clears a key (e.g. after a successful login).
create or replace function public.rate_limit_reset(p_key text) returns void
language sql security definer set search_path = public as $$
  delete from public.rate_limits where key = p_key;
$$;

-- Old windows are useless: drop rows older than a day whenever this runs (called opportunistically by the server).
create or replace function public.rate_limit_prune() returns void
language sql security definer set search_path = public as $$
  delete from public.rate_limits where window_start < now() - interval '1 day';
$$;

-- ------------------------------------------------------------------ security: server (service role) only
alter table public.admin_users enable row level security;
alter table public.rate_limits enable row level security;
grant all on table public.admin_users, public.rate_limits to service_role;
revoke all on table public.admin_users, public.rate_limits from anon, authenticated;
revoke all on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.rate_limit_reset(text) from public, anon, authenticated;
revoke all on function public.rate_limit_prune() from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;
grant execute on function public.rate_limit_reset(text) to service_role;
grant execute on function public.rate_limit_prune() to service_role;

-- ------------------------------------------------------------------ image bucket: images only, 8 MB max
update storage.buckets
   set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
       file_size_limit    = 8 * 1024 * 1024
 where id = 'public-images';

notify pgrst, 'reload schema';
