create policy "course_enrollments_teacher_select_own_courses"
on public.course_enrollments
for select
to authenticated
using (
  exists (
    select 1
    from public.courses c
    join public.teacher_profiles tp on tp.user_id = c.instructor_id and tp.approved = true
    where c.id = course_enrollments.course_id
      and c.instructor_id = (select auth.uid())
      and private.has_role('teacher')
  )
);

create policy "profiles_teacher_select_enrolled_students"
on public.profiles
for select
to authenticated
using (
  exists (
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

alter publication supabase_realtime add table
  public.profiles,
  public.courses,
  public.course_enrollments,
  public.course_assignments,
  public.assignment_submissions,
  public.quiz_attempts,
  public.lesson_progress;

