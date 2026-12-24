-- Keep completed learners' course access consistent with the application UI.
drop policy if exists course_lessons_authenticated_read on public.course_lessons;
create policy course_lessons_authenticated_read
on public.course_lessons
for select
to authenticated
using (
  private.has_role('editor')
  or private.has_role('admin')
  or (
    published = true
    and exists (
      select 1
      from public.course_sections s
      join public.courses c on c.id = s.course_id
      where s.id = course_lessons.section_id
        and c.status = 'published'
    )
    and (
      is_preview = true
      or exists (
        select 1
        from public.course_sections s
        join public.course_enrollments e on e.course_id = s.course_id
        where s.id = course_lessons.section_id
          and e.user_id = (select auth.uid())
          and e.status in ('active','completed')
      )
    )
  )
  or exists (
    select 1
    from public.course_sections s
    join public.courses c on c.id = s.course_id
    join public.teacher_profiles tp on tp.user_id = c.instructor_id and tp.approved = true
    where s.id = course_lessons.section_id
      and c.instructor_id = (select auth.uid())
      and private.has_role('teacher')
  )
);

