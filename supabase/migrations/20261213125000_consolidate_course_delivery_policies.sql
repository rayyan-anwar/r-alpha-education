drop policy if exists course_sections_editor_manage on public.course_sections;
create policy course_sections_editor_insert on public.course_sections
for insert to authenticated with check (private.has_role('editor') or private.has_role('admin'));
create policy course_sections_editor_update on public.course_sections
for update to authenticated using (private.has_role('editor') or private.has_role('admin'))
with check (private.has_role('editor') or private.has_role('admin'));
create policy course_sections_editor_delete on public.course_sections
for delete to authenticated using (private.has_role('editor') or private.has_role('admin'));

drop policy if exists course_lessons_editor_manage on public.course_lessons;
create policy course_lessons_editor_insert on public.course_lessons
for insert to authenticated with check (private.has_role('editor') or private.has_role('admin'));
create policy course_lessons_editor_update on public.course_lessons
for update to authenticated using (private.has_role('editor') or private.has_role('admin'))
with check (private.has_role('editor') or private.has_role('admin'));
create policy course_lessons_editor_delete on public.course_lessons
for delete to authenticated using (private.has_role('editor') or private.has_role('admin'));

drop policy if exists lesson_progress_manage_own on public.lesson_progress;
create policy lesson_progress_insert_own on public.lesson_progress
for insert to authenticated with check (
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
create policy lesson_progress_delete_own on public.lesson_progress
for delete to authenticated using (user_id = (select auth.uid()));
create index if not exists editorial_audit_log_actor_idx on public.editorial_audit_log(actor_id, changed_at desc);
