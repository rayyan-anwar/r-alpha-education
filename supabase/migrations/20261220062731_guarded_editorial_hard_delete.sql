-- Admin-only, terminal-state hard deletion with a database-level safeguard for learner data.
create or replace function private.guard_editorial_hard_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if auth.uid() is null or not private.has_role('admin') then
    raise exception 'administrator role required for permanent deletion';
  end if;

  if tg_table_name in ('opportunities','scholarships','exam_events') then
    if old.status not in ('withdrawn','expired') then
      raise exception 'only withdrawn or expired editorial records may be permanently deleted';
    end if;
  elsif tg_table_name = 'courses' then
    if old.status <> 'archived' then
      raise exception 'only archived courses may be permanently deleted';
    end if;
  else
    raise exception 'unsupported editorial table';
  end if;

  if tg_table_name = 'opportunities' then
    if exists (select 1 from public.opportunity_applications where opportunity_id = old.id)
       or exists (select 1 from public.notifications where opportunity_id = old.id) then
      raise exception 'record is linked to learner Passport or notification history; withdraw it instead';
    end if;
  elsif tg_table_name = 'courses' then
    if exists (select 1 from public.course_enrollments where course_id = old.id)
       or exists (select 1 from public.course_saves where course_id = old.id)
       or exists (select 1 from public.course_sections where course_id = old.id) then
      raise exception 'course has learner or lesson records; archive it instead';
    end if;
  end if;

  return old;
end;
$function$;
revoke all on function private.guard_editorial_hard_delete() from public, anon, authenticated;

drop trigger if exists opportunities_guard_hard_delete on public.opportunities;
create trigger opportunities_guard_hard_delete before delete on public.opportunities
for each row execute function private.guard_editorial_hard_delete();
drop trigger if exists scholarships_guard_hard_delete on public.scholarships;
create trigger scholarships_guard_hard_delete before delete on public.scholarships
for each row execute function private.guard_editorial_hard_delete();
drop trigger if exists exam_events_guard_hard_delete on public.exam_events;
create trigger exam_events_guard_hard_delete before delete on public.exam_events
for each row execute function private.guard_editorial_hard_delete();
drop trigger if exists courses_guard_hard_delete on public.courses;
create trigger courses_guard_hard_delete before delete on public.courses
for each row execute function private.guard_editorial_hard_delete();

drop policy if exists opportunities_editor_delete on public.opportunities;
drop policy if exists scholarships_editor_delete on public.scholarships;
drop policy if exists exam_events_editor_delete on public.exam_events;
drop policy if exists courses_editor_delete on public.courses;
create policy opportunities_admin_delete on public.opportunities
for delete to authenticated using (private.has_role('admin'));
create policy scholarships_admin_delete on public.scholarships
for delete to authenticated using (private.has_role('admin'));
create policy exam_events_admin_delete on public.exam_events
for delete to authenticated using (private.has_role('admin'));
create policy courses_admin_delete on public.courses
for delete to authenticated using (private.has_role('admin'));
