create policy courses_teacher_select_own on public.courses
  for select to authenticated
  using (
    instructor_id = (select auth.uid()) and private.has_role('teacher')
  );
create policy courses_teacher_insert_draft on public.courses
  for insert to authenticated
  with check (
    status = 'draft'
    and instructor_id = (select auth.uid())
    and private.has_role('teacher')
    and exists (
      select 1 from public.teacher_profiles t
      where t.user_id = (select auth.uid()) and t.approved = true
    )
  );
create policy courses_teacher_update_own_draft on public.courses
  for update to authenticated
  using (
    status = 'draft'
    and instructor_id = (select auth.uid())
    and private.has_role('teacher')
    and exists (
      select 1 from public.teacher_profiles t
      where t.user_id = (select auth.uid()) and t.approved = true
    )
  )
  with check (
    status = 'draft'
    and instructor_id = (select auth.uid())
    and private.has_role('teacher')
    and exists (
      select 1 from public.teacher_profiles t
      where t.user_id = (select auth.uid()) and t.approved = true
    )
  );
