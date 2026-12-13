create table if not exists public.scholarships (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources(id),
  title text not null,
  summary text not null,
  eligibility text not null,
  location text,
  publication_date date,
  deadline date,
  status text not null check (status in ('draft', 'published', 'tentative', 'expired', 'withdrawn')),
  official_notice_url text not null,
  verified_at timestamptz,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint scholarships_notice_http check (official_notice_url ~ '^https://'),
  constraint scholarships_publish_review check (
    status not in ('published', 'tentative') or
    (verified_at is not null and reviewed_at is not null and reviewed_by is not null)
  )
);

create index if not exists scholarships_status_deadline_idx
  on public.scholarships(status, deadline);
create index if not exists scholarships_source_id_idx
  on public.scholarships(source_id);
create index if not exists scholarships_reviewed_by_idx
  on public.scholarships(reviewed_by);

alter table public.scholarships enable row level security;
grant select on public.scholarships to anon, authenticated;
grant insert, update, delete on public.scholarships to authenticated;

create policy scholarships_public_read on public.scholarships
  for select to anon, authenticated using (status in ('published', 'tentative', 'expired', 'withdrawn'));
create policy scholarships_editor_insert on public.scholarships for insert to authenticated
  with check (private.has_role('editor') or private.has_role('admin'));
create policy scholarships_editor_update on public.scholarships for update to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));
create policy scholarships_editor_delete on public.scholarships for delete to authenticated
  using (private.has_role('editor') or private.has_role('admin'));
