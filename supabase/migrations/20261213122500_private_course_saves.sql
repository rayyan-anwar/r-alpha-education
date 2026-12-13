create table if not exists public.course_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);
create index if not exists course_saves_user_created_idx
  on public.course_saves (user_id, created_at desc);
alter table public.course_saves enable row level security;
grant select, insert, delete on public.course_saves to authenticated;
create policy course_saves_select_own on public.course_saves
  for select to authenticated using (user_id = (select auth.uid()));
create policy course_saves_insert_own on public.course_saves
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.courses c where c.id = course_id and c.status = 'published'
    )
  );
create policy course_saves_delete_own on public.course_saves
  for delete to authenticated using (user_id = (select auth.uid()));
