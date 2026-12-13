drop policy if exists course_lessons_public_read on public.course_lessons;
create policy course_lessons_public_read on public.course_lessons
for select to anon using (
  published = true and is_preview = true and exists (
    select 1 from public.course_sections s join public.courses c on c.id = s.course_id
    where s.id = section_id and c.status = 'published'
  )
);
drop policy if exists course_lessons_authenticated_read on public.course_lessons;
create policy course_lessons_authenticated_read on public.course_lessons
for select to authenticated using (
  private.has_role('editor') or private.has_role('admin') or
  (published = true and exists (
    select 1 from public.course_sections s join public.courses c on c.id = s.course_id
    where s.id = section_id and c.status = 'published'
  ) and (
    is_preview = true or exists (
      select 1 from public.course_sections s
      join public.course_enrollments e on e.course_id = s.course_id
      where s.id = section_id and e.user_id = (select auth.uid()) and e.status = 'active'
    )
  ))
);
