-- Merge the own-row and teacher-visibility SELECT policies without changing
-- their intended access predicates. This removes duplicate permissive policy
-- evaluation while preserving teacher access to enrolled student profiles.
drop policy if exists course_enrollments_select_own on public.course_enrollments;
drop policy if exists course_enrollments_teacher_select_own_courses on public.course_enrollments;
drop policy if exists course_enrollments_authenticated_select on public.course_enrollments;
create policy course_enrollments_authenticated_select
on public.course_enrollments for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1
    from public.courses c
    join public.teacher_profiles tp on tp.user_id = c.instructor_id and tp.approved = true
    where c.id = course_enrollments.course_id
      and c.instructor_id = (select auth.uid())
      and private.has_role('teacher')
  )
);

drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_teacher_select_enrolled_students on public.profiles;
drop policy if exists profiles_authenticated_select on public.profiles;
create policy profiles_authenticated_select
on public.profiles for select to authenticated
using (
  id = (select auth.uid())
  or exists (
    select 1
    from public.course_enrollments e
    join public.courses c on c.id = e.course_id
    join public.teacher_profiles tp on tp.user_id = c.instructor_id and tp.approved = true
    where e.user_id = profiles.id
      and e.status in ('active','completed')
      and c.instructor_id = (select auth.uid())
      and private.has_role('teacher')
  )
);

