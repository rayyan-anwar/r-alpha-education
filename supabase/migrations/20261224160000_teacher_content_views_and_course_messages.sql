-- Teacher lesson-view analytics and private student-teacher messaging.
create table if not exists public.lesson_views (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  first_viewed_at timestamptz not null default now(),
  last_viewed_at timestamptz not null default now(),
  view_count integer not null default 1 check (view_count > 0),
  unique (lesson_id, viewer_id)
);
create index if not exists lesson_views_course_last_viewed_idx on public.lesson_views(course_id,last_viewed_at desc);
create index if not exists lesson_views_viewer_last_viewed_idx on public.lesson_views(viewer_id,last_viewed_at desc);
alter table public.lesson_views enable row level security;
revoke all on public.lesson_views from anon,authenticated;
grant select,insert on public.lesson_views to authenticated;
grant update (last_viewed_at,view_count) on public.lesson_views to authenticated;

create policy lesson_views_select_participant on public.lesson_views
for select to authenticated using (
  viewer_id=(select auth.uid())
  or exists (
    select 1 from public.courses c
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=lesson_views.course_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);
create policy lesson_views_insert_enrolled_student on public.lesson_views
for insert to authenticated with check (
  viewer_id=(select auth.uid())
  and exists (
    select 1 from public.course_enrollments e
    join public.course_lessons l on l.id=lesson_views.lesson_id and l.published=true
    join public.course_sections s on s.id=l.section_id and s.course_id=e.course_id
    join public.courses c on c.id=e.course_id and c.status='published'
    where e.user_id=(select auth.uid()) and e.course_id=lesson_views.course_id
      and e.status in ('active','completed')
  )
);
create policy lesson_views_update_own on public.lesson_views
for update to authenticated using (
  viewer_id=(select auth.uid())
) with check (
  viewer_id=(select auth.uid())
);

create or replace function public.record_lesson_view(p_lesson_id uuid)
returns void
language plpgsql
security invoker
set search_path=''
as $function$
declare
  v_course_id uuid;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  select c.id into v_course_id
  from public.course_lessons l
  join public.course_sections s on s.id=l.section_id
  join public.courses c on c.id=s.course_id
  join public.course_enrollments e on e.course_id=c.id and e.user_id=v_user_id
  where l.id=p_lesson_id and l.published=true and c.status='published'
    and e.status in ('active','completed');
  if v_course_id is null then raise exception 'Lesson access denied'; end if;
  insert into public.lesson_views(lesson_id,course_id,viewer_id)
  values(p_lesson_id,v_course_id,v_user_id)
  on conflict (lesson_id,viewer_id) do update
    set last_viewed_at=now(), view_count=public.lesson_views.view_count+1;
end;
$function$;
revoke all on function public.record_lesson_view(uuid) from public,anon;
grant execute on function public.record_lesson_view(uuid) to authenticated;

create table if not exists public.course_messages (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint course_messages_sender_is_participant check (sender_id=teacher_id or sender_id=student_id)
);
create index if not exists course_messages_thread_created_idx on public.course_messages(course_id,teacher_id,student_id,created_at);
create index if not exists course_messages_student_created_idx on public.course_messages(student_id,created_at desc);
create index if not exists course_messages_teacher_created_idx on public.course_messages(teacher_id,created_at desc);
alter table public.course_messages enable row level security;
revoke all on public.course_messages from anon,authenticated;
grant select,insert on public.course_messages to authenticated;
grant update (read_at) on public.course_messages to authenticated;

create policy course_messages_select_participants on public.course_messages
for select to authenticated using (
  (
    teacher_id=(select auth.uid())
    and private.has_role('teacher')
    and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
    and exists (select 1 from public.courses c where c.id=course_messages.course_id and c.instructor_id=(select auth.uid()))
  )
  or (
    student_id=(select auth.uid())
    and exists (select 1 from public.course_enrollments e where e.course_id=course_messages.course_id and e.user_id=(select auth.uid()) and e.status in ('active','completed'))
  )
);
create policy course_messages_insert_participants on public.course_messages
for insert to authenticated with check (
  sender_id=(select auth.uid())
  and exists (select 1 from public.courses c where c.id=course_messages.course_id and c.instructor_id=course_messages.teacher_id)
  and (
    (
      sender_id=student_id
      and exists (select 1 from public.course_enrollments e where e.course_id=course_messages.course_id and e.user_id=student_id and e.status in ('active','completed'))
    )
    or
    (
      sender_id=teacher_id
      and private.has_role('teacher')
      and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
    )
  )
);
create policy course_messages_update_read_receipt on public.course_messages
for update to authenticated using (
  (student_id=(select auth.uid()) and sender_id=teacher_id)
  or (teacher_id=(select auth.uid()) and sender_id=student_id)
) with check (
  (student_id=(select auth.uid()) and sender_id=teacher_id)
  or (teacher_id=(select auth.uid()) and sender_id=student_id)
);

do $$
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='course_messages') then
      alter publication supabase_realtime add table public.course_messages;
    end if;
  end if;
end $$;
