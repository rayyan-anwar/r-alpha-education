create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  subject text not null,
  level text not null,
  delivery_mode text not null check (delivery_mode in ('self_paced', 'live', 'cohort')),
  access_type text not null check (access_type in ('free', 'paid')),
  price_inr integer not null default 0 check (price_inr >= 0),
  instructor_id uuid references public.teacher_profiles(user_id) on delete set null,
  enrollment_url text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint courses_url_https check (enrollment_url ~ '^https://'),
  constraint courses_price_access check (
    (access_type = 'free' and price_inr = 0) or
    (access_type = 'paid' and price_inr > 0)
  ),
  constraint courses_publish_review check (
    status <> 'published' or (reviewed_by is not null and reviewed_at is not null and published_at is not null)
  )
);

create index if not exists courses_publication_idx on public.courses(status, subject, level);
create index if not exists courses_instructor_id_idx on public.courses(instructor_id);

alter table public.courses enable row level security;
grant select on public.courses to anon, authenticated;
grant insert, update, delete on public.courses to authenticated;

create policy courses_public_read on public.courses
  for select to anon, authenticated using (status = 'published');
create policy courses_editor_insert on public.courses for insert to authenticated
  with check (private.has_role('editor') or private.has_role('admin'));
create policy courses_editor_update on public.courses for update to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));
create policy courses_editor_delete on public.courses for delete to authenticated
  using (private.has_role('editor') or private.has_role('admin'));
