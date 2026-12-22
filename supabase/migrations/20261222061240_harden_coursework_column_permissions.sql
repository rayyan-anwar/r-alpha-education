drop policy course_assignments_select_access on public.course_assignments;
create policy course_assignments_select_access on public.course_assignments
for select to authenticated using (
  (status='published' and exists (
    select 1 from public.course_enrollments e
    where e.course_id=course_assignments.course_id
      and e.user_id=(select auth.uid()) and e.status in ('active','completed')
  ))
  or teacher_id=(select auth.uid())
  or private.has_role('admin')
  or private.has_role('editor')
);
drop policy assignment_submissions_student_insert on public.assignment_submissions;
create policy assignment_submissions_student_insert on public.assignment_submissions
for insert to authenticated with check (
  student_id=(select auth.uid())
  and (length(btrim(answer_text)) > 0 or attachment_url is not null)
  and status='submitted' and score is null and feedback is null and graded_by is null and graded_at is null
  and exists (
    select 1 from public.course_assignments a
    join public.course_enrollments e on e.course_id=a.course_id
    where a.id=assignment_submissions.assignment_id and a.status='published'
      and e.user_id=(select auth.uid()) and e.status='active'
      and (a.due_at is null or a.due_at >= now())
  )
);
alter table public.assignment_submissions
  add constraint assignment_submissions_has_content
  check (length(btrim(answer_text)) > 0 or attachment_url is not null);
revoke insert,update on public.assignment_submissions from authenticated;
grant insert (assignment_id,student_id,answer_text,attachment_url) on public.assignment_submissions to authenticated;
grant update (status,score,feedback,graded_by,graded_at) on public.assignment_submissions to authenticated;
revoke insert,update on public.course_assignments from authenticated;
grant insert (course_id,teacher_id,title,instructions,due_at,max_score,status,published_at) on public.course_assignments to authenticated;
grant update (title,instructions,due_at,max_score,status,published_at,updated_at) on public.course_assignments to authenticated;
