alter table public.leads add column if not exists btech_qualification text
  check (btech_qualification in ('qualified', 'wrong_fit', 'duplicate', 'unreachable', 'qa'));
