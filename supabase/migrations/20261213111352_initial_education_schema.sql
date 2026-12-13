-- R-Alpha Education initial schema.
-- Apply only to the dedicated R-Alpha Education Supabase project.
-- Never apply this migration to CampusPulse.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  state text,
  education_level text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('student', 'teacher', 'editor', 'admin')),
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users(id),
  primary key (user_id, role)
);

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select (select auth.uid()) is not null and exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = required_role
  );
$function$;

revoke all on function private.has_role(text) from public, anon;
grant execute on function private.has_role(text) to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name'));
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end;
$function$;
revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure private.handle_new_user();

create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  authority_type text not null default 'official',
  url text not null,
  created_at timestamptz not null default now(),
  constraint sources_url_http check (url ~ '^https?://')
);

create table if not exists public.opportunities (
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
  constraint opportunities_notice_http check (official_notice_url ~ '^https?://'),
  constraint opportunities_publish_review check (
    status not in ('published', 'tentative') or
    (verified_at is not null and reviewed_at is not null and reviewed_by is not null)
  )
);

create table if not exists public.opportunity_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  stage text not null default 'interested'
    check (stage in ('interested', 'preparing', 'applied', 'assessment', 'interview', 'selected', 'not_selected')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create table if not exists public.exam_events (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources(id),
  title text not null,
  exam_name text not null,
  event_type text not null,
  event_date date,
  date_status text not null check (date_status in ('confirmed', 'tentative', 'notice_only')),
  official_notice_url text not null,
  publication_date date,
  verified_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'published', 'withdrawn')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint exam_notice_http check (official_notice_url ~ '^https?://'),
  constraint exam_publish_review check (
    status <> 'published' or
    (verified_at is not null and reviewed_at is not null and reviewed_by is not null)
  )
);

create table if not exists public.study_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_key text not null,
  task_key text not null,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, plan_key, task_key)
);

create table if not exists public.teacher_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  experience_summary text not null,
  credentials_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz
);

create table if not exists public.teacher_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  subjects text[] not null default '{}',
  bio text not null,
  approved boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists opportunities_publication_idx
  on public.opportunities (status, deadline);
create index if not exists exam_events_publication_idx
  on public.exam_events (status, event_date);
create index if not exists opportunity_applications_user_idx
  on public.opportunity_applications (user_id, updated_at desc);
create index if not exists study_progress_user_idx
  on public.study_progress (user_id, plan_key);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.sources enable row level security;
alter table public.opportunities enable row level security;
alter table public.opportunity_applications enable row level security;
alter table public.exam_events enable row level security;
alter table public.study_progress enable row level security;
alter table public.teacher_applications enable row level security;
alter table public.teacher_profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "roles_select_own_or_admin" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or private.has_role('admin'));

create policy "sources_public_read" on public.sources
  for select to anon, authenticated using (true);
create policy "sources_editor_manage" on public.sources
  for all to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));

create policy "opportunities_public_read" on public.opportunities
  for select to anon, authenticated using (status in ('published', 'tentative', 'expired', 'withdrawn'));
create policy "opportunities_editor_manage" on public.opportunities
  for all to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));

create policy "passport_select_own" on public.opportunity_applications
  for select to authenticated using (user_id = (select auth.uid()));
create policy "passport_insert_own" on public.opportunity_applications
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.status in ('published', 'tentative')
    )
  );
create policy "passport_update_own" on public.opportunity_applications
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "passport_delete_own" on public.opportunity_applications
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "exam_events_public_read" on public.exam_events
  for select to anon, authenticated using (status = 'published');
create policy "exam_events_editor_manage" on public.exam_events
  for all to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));

create policy "study_progress_select_own" on public.study_progress
  for select to authenticated using (user_id = (select auth.uid()));
create policy "study_progress_insert_own" on public.study_progress
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "study_progress_update_own" on public.study_progress
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "study_progress_delete_own" on public.study_progress
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "teacher_application_select_own_or_admin" on public.teacher_applications
  for select to authenticated
  using (user_id = (select auth.uid()) or private.has_role('admin'));
create policy "teacher_application_submit_own" on public.teacher_applications
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "teacher_application_review_admin" on public.teacher_applications
  for update to authenticated
  using (private.has_role('admin')) with check (private.has_role('admin'));

create policy "teacher_profiles_public_read_approved" on public.teacher_profiles
  for select to anon, authenticated using (approved = true);
create policy "teacher_profiles_admin_manage" on public.teacher_profiles
  for all to authenticated
  using (private.has_role('admin')) with check (private.has_role('admin'));


-- Explicit Data API privileges; RLS policies remain the row-level gate.
grant select on public.sources to anon, authenticated;
grant select on public.opportunities to anon, authenticated;
grant select on public.exam_events to anon, authenticated;
grant select on public.teacher_profiles to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update, delete on public.opportunity_applications to authenticated;
grant select, insert, update, delete on public.study_progress to authenticated;
grant select, insert, update on public.teacher_applications to authenticated;
grant insert, update, delete on public.sources to authenticated;
grant insert, update, delete on public.opportunities to authenticated;
grant insert, update, delete on public.exam_events to authenticated;
grant insert, update, delete on public.teacher_profiles to authenticated;
