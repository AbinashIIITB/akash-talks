-- =====================================================================================
-- AkashTalks content engine: queue of article topics that the scheduled writer turns into
-- published articles. Run AFTER 20261118b_team_access_security.sql. Safe to re-run.
-- =====================================================================================

create table if not exists public.content_topics (
  id            bigserial primary key,
  topic         text not null,                 -- what the article must answer, e.g. "IEMJEE 2027 registration documents checklist"
  keyword       text,                          -- main search phrase to rank for
  cluster       text,                          -- iemjee | iemcet | iem-admission | campuses | courses | comparisons | uem | routes | money | careers | timeline
  angle         text,                          -- optional: who it's for / what makes it different
  priority      integer not null default 50,   -- higher first
  status        text not null default 'queued'
                check (status in ('queued', 'writing', 'published', 'held', 'failed', 'skipped')),
  attempts      integer not null default 0,
  article_path  text,                          -- set once published (or held as a draft)
  notes         text,                          -- why it was held / failed
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  published_at  timestamptz
);
create unique index if not exists content_topics_topic_uidx on public.content_topics (lower(topic));
create index if not exists content_topics_queue_idx on public.content_topics (status, priority desc, id);
create index if not exists content_topics_published_idx on public.content_topics (published_at desc);

alter table public.content_topics enable row level security;
grant all on table public.content_topics to service_role;
grant usage, select on sequence public.content_topics_id_seq to service_role;
revoke all on table public.content_topics from anon, authenticated;

notify pgrst, 'reload schema';
