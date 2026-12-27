create table if not exists public.coaching_learning_resources (
 id uuid primary key default gen_random_uuid(), centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 course_id uuid references public.coaching_courses(id) on delete set null, batch_id uuid references public.coaching_batches(id) on delete set null,
 title text not null check (char_length(btrim(title)) between 3 and 180), description text not null default '' check (char_length(description) <= 1500),
 resource_type text not null check (resource_type in ('recorded_video','study_notes','practice_test','other')),
 resource_url text not null check (resource_url ~ '^https://'), published_at timestamptz not null default now(),
 created_by uuid not null references auth.users(id), created_at timestamptz not null default now()
);
create index if not exists coaching_resources_centre_idx on public.coaching_learning_resources(centre_id,published_at desc);
alter table public.coaching_learning_resources enable row level security;
create policy coaching_resources_owner_all on public.coaching_learning_resources for all to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_resources_student_read on public.coaching_learning_resources for select to authenticated using (published_at<=now() and exists (select 1 from public.coaching_students s where s.centre_id=public.coaching_learning_resources.centre_id and s.student_user_id=(select auth.uid()) and (public.coaching_learning_resources.batch_id is null or s.batch_id=public.coaching_learning_resources.batch_id)));
grant select,insert,update,delete on public.coaching_learning_resources to authenticated;