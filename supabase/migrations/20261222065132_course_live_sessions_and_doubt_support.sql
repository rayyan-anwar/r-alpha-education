-- Live classroom scheduling and course doubt support.
create table if not exists public.course_live_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete restrict,
  title text not null check (length(btrim(title)) between 3 and 180),
  description text not null default '' check (length(description) <= 5000),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  meeting_url text not null check (meeting_url ~ '^https://'),
  status text not null default 'scheduled' check (status in ('scheduled','live','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check (ends_at - starts_at <= interval '12 hours')
);
create index if not exists course_live_sessions_course_start_idx on public.course_live_sessions(course_id,starts_at);
create index if not exists course_live_sessions_teacher_start_idx on public.course_live_sessions(teacher_id,starts_at desc);
alter table public.course_live_sessions enable row level security;
revoke all on public.course_live_sessions from anon, authenticated;
grant select,insert,update,delete on public.course_live_sessions to authenticated;
drop policy if exists live_sessions_select_access on public.course_live_sessions;
create policy live_sessions_select_access on public.course_live_sessions for select to authenticated using (
  teacher_id=(select auth.uid())
  or exists (select 1 from public.course_enrollments e where e.course_id=course_live_sessions.course_id and e.user_id=(select auth.uid()) and e.status in ('active','completed'))
  or private.has_role('admin') or private.has_role('editor')
);
drop policy if exists live_sessions_teacher_insert on public.course_live_sessions;
create policy live_sessions_teacher_insert on public.course_live_sessions for insert to authenticated with check (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and exists (select 1 from public.courses c where c.id=course_live_sessions.course_id and c.instructor_id=(select auth.uid()))
);
drop policy if exists live_sessions_teacher_update on public.course_live_sessions;
create policy live_sessions_teacher_update on public.course_live_sessions for update to authenticated using (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and exists (select 1 from public.courses c where c.id=course_live_sessions.course_id and c.instructor_id=(select auth.uid()))
) with check (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and exists (select 1 from public.courses c where c.id=course_live_sessions.course_id and c.instructor_id=(select auth.uid()))
);
drop policy if exists live_sessions_teacher_delete on public.course_live_sessions;
create policy live_sessions_teacher_delete on public.course_live_sessions for delete to authenticated using (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and exists (select 1 from public.courses c where c.id=course_live_sessions.course_id and c.instructor_id=(select auth.uid()))
);

create table if not exists public.course_doubts (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id uuid references public.course_lessons(id) on delete set null,
  student_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) between 3 and 180),
  question text not null check (length(btrim(question)) between 5 and 12000),
  status text not null default 'open' check (status in ('open','answered','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists course_doubts_course_date_idx on public.course_doubts(course_id,created_at desc);
create index if not exists course_doubts_student_date_idx on public.course_doubts(student_id,created_at desc);
alter table public.course_doubts enable row level security;
revoke all on public.course_doubts from anon, authenticated;
grant select,insert on public.course_doubts to authenticated;
grant update (status,updated_at) on public.course_doubts to authenticated;
drop policy if exists course_doubts_select_access on public.course_doubts;
create policy course_doubts_select_access on public.course_doubts for select to authenticated using (
  student_id=(select auth.uid())
  or exists (select 1 from public.courses c where c.id=course_doubts.course_id and c.instructor_id=(select auth.uid()))
  or private.has_role('admin') or private.has_role('editor')
);
drop policy if exists course_doubts_student_insert on public.course_doubts;
create policy course_doubts_student_insert on public.course_doubts for insert to authenticated with check (
  student_id=(select auth.uid()) and status='open'
  and exists (select 1 from public.course_enrollments e where e.course_id=course_doubts.course_id and e.user_id=(select auth.uid()) and e.status='active')
  and (lesson_id is null or exists (select 1 from public.course_lessons l join public.course_sections s on s.id=l.section_id where l.id=course_doubts.lesson_id and s.course_id=course_doubts.course_id))
);
drop policy if exists course_doubts_teacher_update on public.course_doubts;
create policy course_doubts_teacher_update on public.course_doubts for update to authenticated using (
  exists (select 1 from public.courses c where c.id=course_doubts.course_id and c.instructor_id=(select auth.uid()))
  and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
) with check (
  exists (select 1 from public.courses c where c.id=course_doubts.course_id and c.instructor_id=(select auth.uid()))
  and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and status in ('open','answered','closed')
);

create table if not exists public.course_doubt_replies (
  id uuid primary key default gen_random_uuid(),
  doubt_id uuid not null references public.course_doubts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (length(btrim(body)) between 1 and 12000),
  created_at timestamptz not null default now()
);
create index if not exists course_doubt_replies_doubt_date_idx on public.course_doubt_replies(doubt_id,created_at);
alter table public.course_doubt_replies enable row level security;
revoke all on public.course_doubt_replies from anon, authenticated;
grant select,insert on public.course_doubt_replies to authenticated;
drop policy if exists course_doubt_replies_select_access on public.course_doubt_replies;
create policy course_doubt_replies_select_access on public.course_doubt_replies for select to authenticated using (
  exists (select 1 from public.course_doubts d where d.id=course_doubt_replies.doubt_id and (
    d.student_id=(select auth.uid())
    or exists (select 1 from public.courses c where c.id=d.course_id and c.instructor_id=(select auth.uid()))
    or private.has_role('admin') or private.has_role('editor')
  ))
);
drop policy if exists course_doubt_replies_insert_access on public.course_doubt_replies;
create policy course_doubt_replies_insert_access on public.course_doubt_replies for insert to authenticated with check (
  author_id=(select auth.uid())
  and exists (select 1 from public.course_doubts d where d.id=course_doubt_replies.doubt_id and (
    d.student_id=(select auth.uid())
    or (exists (select 1 from public.courses c where c.id=d.course_id and c.instructor_id=(select auth.uid()))
      and private.has_role('teacher')
      and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true))
  ))
);
