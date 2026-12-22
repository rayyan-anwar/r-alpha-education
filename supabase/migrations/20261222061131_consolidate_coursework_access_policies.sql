drop policy course_assignments_student_read on public.course_assignments;
drop policy course_assignments_teacher_read on public.course_assignments;
create policy course_assignments_select_access on public.course_assignments
for select to authenticated using (
  (status='published' and exists (
    select 1 from public.course_enrollments e
    where e.course_id=course_assignments.course_id and e.user_id=(select auth.uid())
  ))
  or teacher_id=(select auth.uid())
  or private.has_role('admin')
  or private.has_role('editor')
);
drop policy assignment_submissions_student_read on public.assignment_submissions;
drop policy assignment_submissions_teacher_read on public.assignment_submissions;
create policy assignment_submissions_select_access on public.assignment_submissions
for select to authenticated using (
  student_id=(select auth.uid())
  or exists (select 1 from public.course_assignments a where a.id=assignment_submissions.assignment_id and a.teacher_id=(select auth.uid()))
  or private.has_role('admin')
  or private.has_role('editor')
);
revoke all on public.course_assignments from anon;
revoke all on public.assignment_submissions from anon;
