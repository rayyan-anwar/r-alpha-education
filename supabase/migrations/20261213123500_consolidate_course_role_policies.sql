drop policy if exists courses_editor_insert on public.courses;
drop policy if exists courses_teacher_insert_draft on public.courses;
create policy courses_authenticated_insert on public.courses
  for insert to authenticated
  with check (
    private.has_role('editor') or private.has_role('admin') or (
      status = 'draft'
      and instructor_id = (select auth.uid())
      and private.has_role('teacher')
      and exists (
        select 1 from public.teacher_profiles t
        where t.user_id = (select auth.uid()) and t.approved = true
      )
    )
  );

drop policy if exists courses_authenticated_read on public.courses;
drop policy if exists courses_teacher_select_own on public.courses;
create policy courses_authenticated_read on public.courses
  for select to authenticated
  using (
    status = 'published'
    or private.has_role('editor')
    or private.has_role('admin')
    or (instructor_id = (select auth.uid()) and private.has_role('teacher'))
  );

drop policy if exists courses_editor_update on public.courses;
drop policy if exists courses_teacher_update_own_draft on public.courses;
create policy courses_authenticated_update on public.courses
  for update to authenticated
  using (
    private.has_role('editor') or private.has_role('admin') or (
      status = 'draft'
      and instructor_id = (select auth.uid())
      and private.has_role('teacher')
      and exists (
        select 1 from public.teacher_profiles t
        where t.user_id = (select auth.uid()) and t.approved = true
      )
    )
  )
  with check (
    private.has_role('editor') or private.has_role('admin') or (
      status = 'draft'
      and instructor_id = (select auth.uid())
      and private.has_role('teacher')
      and exists (
        select 1 from public.teacher_profiles t
        where t.user_id = (select auth.uid()) and t.approved = true
      )
    )
  );
