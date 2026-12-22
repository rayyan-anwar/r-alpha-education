drop policy course_sections_editor_update on public.course_sections;
create policy course_sections_editor_update on public.course_sections
for update to authenticated using (
  private.has_role('editor') or private.has_role('admin')
  or exists (
    select 1 from public.courses c join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())
      and c.status='draft' and private.has_role('teacher')
  )
) with check (
  private.has_role('editor') or private.has_role('admin')
  or exists (
    select 1 from public.courses c join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())
      and c.status='draft' and private.has_role('teacher')
  )
);
drop policy course_sections_editor_delete on public.course_sections;
create policy course_sections_editor_delete on public.course_sections
for delete to authenticated using (
  private.has_role('editor') or private.has_role('admin')
  or exists (
    select 1 from public.courses c join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())
      and c.status='draft' and private.has_role('teacher')
  )
);