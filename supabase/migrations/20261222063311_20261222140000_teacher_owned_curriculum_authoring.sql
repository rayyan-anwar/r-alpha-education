create index if not exists course_sections_course_position_idx on public.course_sections(course_id,position);
create index if not exists course_lessons_section_position_idx on public.course_lessons(section_id,position);

create policy course_sections_teacher_owner_read on public.course_sections
for select to authenticated using (
  exists (
    select 1 from public.courses c
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);
create policy course_sections_teacher_owner_insert on public.course_sections
for insert to authenticated with check (
  exists (
    select 1 from public.courses c
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);
create policy course_sections_teacher_owner_update on public.course_sections
for update to authenticated using (
  exists (
    select 1 from public.courses c
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
) with check (
  exists (
    select 1 from public.courses c
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);
create policy course_sections_teacher_owner_delete on public.course_sections
for delete to authenticated using (
  exists (
    select 1 from public.courses c
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where c.id=course_sections.course_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);

create policy course_lessons_teacher_owner_read on public.course_lessons
for select to authenticated using (
  exists (
    select 1 from public.course_sections s
    join public.courses c on c.id=s.course_id
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);
create policy course_lessons_teacher_owner_insert on public.course_lessons
for insert to authenticated with check (
  published=false and is_preview=false
  and exists (
    select 1 from public.course_sections s
    join public.courses c on c.id=s.course_id
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);
create policy course_lessons_teacher_owner_update on public.course_lessons
for update to authenticated using (
  published=false
  and exists (
    select 1 from public.course_sections s
    join public.courses c on c.id=s.course_id
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
) with check (
  published=false and is_preview=false
  and exists (
    select 1 from public.course_sections s
    join public.courses c on c.id=s.course_id
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);
create policy course_lessons_teacher_owner_delete on public.course_lessons
for delete to authenticated using (
  published=false
  and exists (
    select 1 from public.course_sections s
    join public.courses c on c.id=s.course_id
    join public.teacher_profiles tp on tp.user_id=c.instructor_id and tp.approved=true
    where s.id=course_lessons.section_id and c.instructor_id=(select auth.uid())
      and private.has_role('teacher')
  )
);
