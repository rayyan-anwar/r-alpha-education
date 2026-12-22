drop policy course_assignments_teacher_update on public.course_assignments;
create policy course_assignments_teacher_update on public.course_assignments
for update to authenticated using (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and exists (select 1 from public.courses c where c.id=course_assignments.course_id and c.instructor_id=(select auth.uid()))
) with check (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and exists (select 1 from public.courses c where c.id=course_assignments.course_id and c.instructor_id=(select auth.uid()))
);
drop policy course_assignments_teacher_delete on public.course_assignments;
create policy course_assignments_teacher_delete on public.course_assignments
for delete to authenticated using (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and exists (select 1 from public.courses c where c.id=course_assignments.course_id and c.instructor_id=(select auth.uid()))
);
drop policy assignment_submissions_teacher_grade on public.assignment_submissions;
create policy assignment_submissions_teacher_grade on public.assignment_submissions
for update to authenticated using (
  exists (
    select 1 from public.course_assignments a
    where a.id=assignment_submissions.assignment_id and a.teacher_id=(select auth.uid())
  )
  and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
) with check (
  exists (
    select 1 from public.course_assignments a
    where a.id=assignment_submissions.assignment_id and a.teacher_id=(select auth.uid())
  )
  and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and status in ('graded','returned')
  and graded_by=(select auth.uid())
  and graded_at is not null
  and score is not null
  and score >= 0
  and score <= (select a.max_score from public.course_assignments a where a.id=assignment_submissions.assignment_id)
);