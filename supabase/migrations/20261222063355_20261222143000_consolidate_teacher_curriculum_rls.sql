drop policy course_sections_teacher_owner_read on public.course_sections;
drop policy course_sections_teacher_owner_insert on public.course_sections;
drop policy course_sections_teacher_owner_update on public.course_sections;
drop policy course_sections_teacher_owner_delete on public.course_sections;
drop policy course_lessons_teacher_owner_read on public.course_lessons;
drop policy course_lessons_teacher_owner_insert on public.course_lessons;
drop policy course_lessons_teacher_owner_update on public.course_lessons;
drop policy course_lessons_teacher_owner_delete on public.course_lessons;

drop policy course_sections_authenticated_read on public.course_sections;
create policy course_sections_authenticated_read on public.course_sections
for select to authenticated using (
  private.has_role('editor') or private.has_role('admin')
  or exists (select 1 from public.courses c where c.id=course_sections.course_id and c.status='published')
  or exists (
    select 1 from public.courses c join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
  )
);
drop policy course_sections_editor_insert on public.course_sections;
create policy course_sections_editor_insert on public.course_sections
for insert to authenticated with check (
  private.has_role('editor') or private.has_role('admin')
  or exists (
    select 1 from public.courses c join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
  )
);
drop policy course_sections_editor_update on public.course_sections;
create policy course_sections_editor_update on public.course_sections
for update to authenticated using (
  private.has_role('editor') or private.has_role('admin')
  or exists (
    select 1 from public.courses c join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
  )
) with check (
  private.has_role('editor') or private.has_role('admin')
  or exists (
    select 1 from public.courses c join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
  )
);
drop policy course_sections_editor_delete on public.course_sections;
create policy course_sections_editor_delete on public.course_sections
for delete to authenticated using (
  private.has_role('editor') or private.has_role('admin')
  or exists (
    select 1 from public.courses c join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
  )
);

drop policy course_lessons_authenticated_read on public.course_lessons;
create policy course_lessons_authenticated_read on public.course_lessons
for select to authenticated using (
  private.has_role('editor') or private.has_role('admin')
  or (
    published=true and exists (
      select 1 from public.course_sections s join public.courses c on c.id=s.course_id
      where s.id=course_lessons.section_id and c.status='published'
    )
    and (
      is_preview=true or exists (
        select 1 from public.course_sections s join public.course_enrollments e on e.course_id=s.course_id
        where s.id=course_lessons.section_id and e.user_id=(select auth.uid()) and e.status='active'
      )
    )
  )
  or exists (
    select 1 from public.course_sections s join public.courses c on c.id=s.course_id
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
  )
);
drop policy course_lessons_editor_insert on public.course_lessons;
create policy course_lessons_editor_insert on public.course_lessons
for insert to authenticated with check (
  private.has_role('editor') or private.has_role('admin')
  or (
    published=false and is_preview=false
    and exists (
      select 1 from public.course_sections s join public.courses c on c.id=s.course_id
      join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
      where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
    )
  )
);
drop policy course_lessons_editor_update on public.course_lessons;
create policy course_lessons_editor_update on public.course_lessons
for update to authenticated using (
  private.has_role('editor') or private.has_role('admin')
  or (
    published=false and exists (
      select 1 from public.course_sections s join public.courses c on c.id=s.course_id
      join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
      where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
    )
  )
) with check (
  private.has_role('editor') or private.has_role('admin')
  or (
    published=false and is_preview=false
    and exists (
      select 1 from public.course_sections s join public.courses c on c.id=s.course_id
      join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
      where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
    )
  )
);
drop policy course_lessons_editor_delete on public.course_lessons;
create policy course_lessons_editor_delete on public.course_lessons
for delete to authenticated using (
  private.has_role('editor') or private.has_role('admin')
  or (
    published=false and exists (
      select 1 from public.course_sections s join public.courses c on c.id=s.course_id
      join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
      where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid()) and private.has_role('teacher')
    )
  )
);
