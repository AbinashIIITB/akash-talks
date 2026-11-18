-- =====================================================================================
-- AkashTalks admin CMS: one-time database setup.
--
-- HOW TO RUN: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- It is safe to run more than once (every statement is idempotent).
--
-- SECURITY MODEL: Row Level Security is ON for every table and there are NO policies, so the
-- public (anon) key can read and write nothing. Only the server, using SUPABASE_SERVICE_ROLE_KEY
-- (which bypasses RLS), touches these tables. The one exception is the `public-images` storage
-- bucket, which is public-read so uploaded pictures can be shown on the website.
-- =====================================================================================

-- ------------------------------------------------------------------ page content documents
-- One row per editable page/section ("home", "navbar", "footer", ...). `data` is the published
-- document, `draft` the unpublished edit (only visible in admin preview).
create table if not exists public.site_content (
  key         text primary key,
  data        jsonb,
  draft       jsonb,
  updated_at  timestamptz not null default now(),
  updated_by  text
);

-- History of every publish (the admin "Version history" panel; latest 50 are shown).
create table if not exists public.site_content_versions (
  id          bigserial primary key,
  key         text not null,
  data        jsonb not null,
  created_at  timestamptz not null default now(),
  created_by  text
);
create index if not exists site_content_versions_key_idx
  on public.site_content_versions (key, created_at desc, id desc);

-- ------------------------------------------------------------------ records (colleges, exams, articles, ...)
-- collection = 'colleges' | 'medical-colleges' | 'exams' | 'articles' | 'sources'
-- id         = the record's slug (colleges, exams), path (articles, e.g. '/guides/x') or key (sources)
-- data       = for a bundled record: only the fields the admin changed (merged over the built-in record);
--              for a brand-new record: the full record. NULL = nothing published yet.
-- draft      = unpublished edit, visible only in admin preview
-- status     = 'hidden' removes the record from the public website
create table if not exists public.site_records (
  collection  text not null,
  id          text not null,
  data        jsonb,
  draft       jsonb,
  status      text not null default 'published' check (status in ('published', 'hidden')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  text,
  primary key (collection, id)
);
create index if not exists site_records_collection_created_idx
  on public.site_records (collection, created_at, id);
create index if not exists site_records_collection_updated_idx
  on public.site_records (collection, updated_at desc);

create table if not exists public.site_record_versions (
  id          bigserial primary key,
  collection  text not null,
  record_id   text not null,
  data        jsonb not null,
  created_at  timestamptz not null default now(),
  created_by  text
);
create index if not exists site_record_versions_record_idx
  on public.site_record_versions (collection, record_id, created_at desc, id desc);

-- ------------------------------------------------------------------ leads (student enquiries)
-- Filled by /api/contact and /api/counselling (in addition to Google Sheets / email / CRM).
-- Only visible in the admin Leads screen, behind the separate LEADS_PASSWORD.
create table if not exists public.leads (
  id                  uuid primary key default gen_random_uuid(),
  lead_type           text,
  first_name          text,
  last_name           text,
  full_name           text,
  phone               text,
  email               text,
  message             text,
  interested_college  text,
  source_page         text,
  utm                 jsonb not null default '{}'::jsonb,
  status              text not null default 'New',
  notes               text,
  created_at          timestamptz not null default now()
);

-- Ensure backwards-compatibility if `leads` was created with an earlier schema:
alter table public.leads add column if not exists first_name text;
alter table public.leads add column if not exists last_name text;
alter table public.leads add column if not exists full_name text;
alter table public.leads add column if not exists source_page text;
alter table public.leads add column if not exists utm jsonb not null default '{}'::jsonb;
create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_lead_type_idx on public.leads (lead_type);
create index if not exists leads_phone_idx on public.leads (phone);

-- ------------------------------------------------------------------ Row Level Security: ON, no policies
alter table public.site_content          enable row level security;
alter table public.site_content_versions enable row level security;
alter table public.site_records          enable row level security;
alter table public.site_record_versions  enable row level security;
alter table public.leads                 enable row level security;

-- ------------------------------------------------------------------ server access (service role)
-- Newer Supabase projects may not grant new tables to the API roles automatically. The server uses the
-- service role, so grant it full access explicitly. anon/authenticated get nothing (RLS on, no policies).
grant usage on schema public to service_role;
grant all on table public.site_content, public.site_content_versions, public.site_records,
  public.site_record_versions, public.leads to service_role;
grant usage, select on sequence public.site_content_versions_id_seq, public.site_record_versions_id_seq to service_role;
revoke all on table public.site_content, public.site_content_versions, public.site_records,
  public.site_record_versions, public.leads from anon, authenticated;

-- Tell the API to pick up the new tables right away.
notify pgrst, 'reload schema';

-- ------------------------------------------------------------------ image storage (public read)
-- Bucket used by the admin Media library. Anyone can VIEW files in it (they are website images);
-- uploads and deletes happen only through the server with the service-role key.
insert into storage.buckets (id, name, public)
values ('public-images', 'public-images', true)
on conflict (id) do nothing;

drop policy if exists "public-images public read" on storage.objects;
create policy "public-images public read"
  on storage.objects
  for select
  using (bucket_id = 'public-images');

-- Done. Now set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server (see .env.example).
