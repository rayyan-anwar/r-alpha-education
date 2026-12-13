-- Priority 0-5 operational foundations: course delivery, free enrolment, learner progress,
-- notification preferences and immutable editorial change history.
create table if not exists public.course_sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  description text not null default '',
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, position)
);
create index if not exists course_sections_course_position_idx on public.course_sections(course_id, position);

create table if not exists public.course_lessons (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.course_sections(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  lesson_type text not null default 'text' check (lesson_type in ('text', 'video', 'external')),
  body_markdown text not null default '',
  content_url text,
  duration_minutes integer not null default 0 check (duration_minutes between 0 and 600),
  position integer not null default 0 check (position >= 0),
  is_preview boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint course_lesson_url_https check (content_url is null or content_url ~ '^https://'),
  unique (section_id, position)
);
create index if not exists course_lessons_section_position_idx on public.course_lessons(section_id, position);

create table if not exists public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'completed', 'cancelled')),
  unique (user_id, course_id)
);
create index if not exists course_enrollments_course_idx on public.course_enrollments(course_id);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.course_lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_enabled boolean not null default true,
  in_app_enabled boolean not null default true,
  deadline_reminders boolean not null default true,
  course_updates boolean not null default true,
  weekly_learning_summary boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.editorial_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  table_name text not null,
  record_id uuid not null,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  old_record jsonb,
  new_record jsonb,
  changed_at timestamptz not null default now()
);
create index if not exists editorial_audit_log_record_idx on public.editorial_audit_log(table_name, record_id, changed_at desc);

create or replace function private.capture_editorial_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  old_data jsonb;
  new_data jsonb;
  row_id uuid;
begin
  if tg_op <> 'INSERT' then old_data := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then new_data := to_jsonb(new); end if;
  row_id := coalesce((new_data ->> 'id')::uuid, (old_data ->> 'id')::uuid);
  insert into public.editorial_audit_log(actor_id, table_name, record_id, action, old_record, new_record)
  values (auth.uid(), tg_table_name, row_id, tg_op, old_data, new_data);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$function$;
revoke all on function private.capture_editorial_change() from public, anon, authenticated;

drop trigger if exists opportunities_audit on public.opportunities;
create trigger opportunities_audit after insert or update or delete on public.opportunities
for each row execute function private.capture_editorial_change();
drop trigger if exists exam_events_audit on public.exam_events;
create trigger exam_events_audit after insert or update or delete on public.exam_events
for each row execute function private.capture_editorial_change();
drop trigger if exists scholarships_audit on public.scholarships;
create trigger scholarships_audit after insert or update or delete on public.scholarships
for each row execute function private.capture_editorial_change();
drop trigger if exists courses_audit on public.courses;
create trigger courses_audit after insert or update or delete on public.courses
for each row execute function private.capture_editorial_change();

alter table public.course_sections enable row level security;
alter table public.course_lessons enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.editorial_audit_log enable row level security;

grant select on public.course_sections, public.course_lessons to anon, authenticated;
grant insert, update, delete on public.course_sections, public.course_lessons to authenticated;
grant select, insert on public.course_enrollments to authenticated;
grant select, insert, delete on public.lesson_progress to authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
grant select on public.editorial_audit_log to authenticated;

create policy course_sections_public_read on public.course_sections
for select to anon, authenticated using (
  exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
);
create policy course_sections_editor_manage on public.course_sections
for all to authenticated using (private.has_role('editor') or private.has_role('admin'))
with check (private.has_role('editor') or private.has_role('admin'));

create policy course_lessons_public_read on public.course_lessons
for select to anon, authenticated using (
  published = true and exists (
    select 1 from public.course_sections s join public.courses c on c.id = s.course_id
    where s.id = section_id and c.status = 'published'
  )
);
create policy course_lessons_editor_manage on public.course_lessons
for all to authenticated using (private.has_role('editor') or private.has_role('admin'))
with check (private.has_role('editor') or private.has_role('admin'));

create policy course_enrollments_select_own on public.course_enrollments
for select to authenticated using (user_id = (select auth.uid()));
create policy course_enrollments_free_insert_own on public.course_enrollments
for insert to authenticated with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.courses c
    where c.id = course_id and c.status = 'published' and c.access_type = 'free'
  )
);
create policy lesson_progress_select_own on public.lesson_progress
for select to authenticated using (user_id = (select auth.uid()));
create policy lesson_progress_manage_own on public.lesson_progress
for all to authenticated using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.course_enrollments e
    where e.user_id = (select auth.uid()) and e.status = 'active'
      and exists (
        select 1 from public.course_lessons l
        join public.course_sections s on s.id = l.section_id
        where l.id = lesson_id and s.course_id = e.course_id
      )
  )
);

create policy notification_preferences_select_own on public.notification_preferences
for select to authenticated using (user_id = (select auth.uid()));
create policy notification_preferences_insert_own on public.notification_preferences
for insert to authenticated with check (user_id = (select auth.uid()));
create policy notification_preferences_update_own on public.notification_preferences
for update to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy editorial_audit_log_admin_read on public.editorial_audit_log
for select to authenticated using (private.has_role('admin'));
create index if not exists course_saves_course_id_idx on public.course_saves(course_id);
