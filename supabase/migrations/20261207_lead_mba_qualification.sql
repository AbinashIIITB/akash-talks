-- Ensure both review fields exist before the release reads them together.
alter table public.leads
  add column if not exists btech_qualification text
    check (btech_qualification in ('qualified', 'wrong_fit', 'duplicate', 'unreachable', 'qa')),
  add column if not exists mba_qualification text
    check (mba_qualification in ('qualified', 'wrong_fit', 'duplicate', 'unreachable', 'qa'));
