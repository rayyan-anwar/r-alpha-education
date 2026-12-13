drop policy if exists course_sections_public_read on public.course_sections;
create policy course_sections_public_read on public.course_sections
for select to anon using (
  exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
);
create policy course_sections_authenticated_read on public.course_sections
for select to authenticated using (
  private.has_role('editor') or private.has_role('admin') or
  exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
);

drop policy if exists course_lessons_public_read on public.course_lessons;
create policy course_lessons_public_read on public.course_lessons
for select to anon using (
  published = true and exists (
    select 1 from public.course_sections s join public.courses c on c.id = s.course_id
    where s.id = section_id and c.status = 'published'
  )
);
create policy course_lessons_authenticated_read on public.course_lessons
for select to authenticated using (
  private.has_role('editor') or private.has_role('admin') or
  (published = true and exists (
    select 1 from public.course_sections s join public.courses c on c.id = s.course_id
    where s.id = section_id and c.status = 'published'
  ))
);
