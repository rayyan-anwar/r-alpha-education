-- Separate anonymous public reads from authenticated editorial reads.
-- This prevents anonymous roles from needing EXECUTE on the private role helper.

drop policy if exists opportunities_select_public_or_editor on public.opportunities;
create policy opportunities_anon_read on public.opportunities
  for select to anon using (status in ('published', 'tentative', 'expired', 'withdrawn'));
create policy opportunities_authenticated_read on public.opportunities
  for select to authenticated using (
    status in ('published', 'tentative', 'expired', 'withdrawn')
    or private.has_role('editor') or private.has_role('admin')
  );

drop policy if exists exam_events_select_public_or_editor on public.exam_events;
create policy exam_events_anon_read on public.exam_events
  for select to anon using (status = 'published');
create policy exam_events_authenticated_read on public.exam_events
  for select to authenticated using (
    status = 'published' or private.has_role('editor') or private.has_role('admin')
  );

drop policy if exists scholarships_select_public_or_editor on public.scholarships;
create policy scholarships_anon_read on public.scholarships
  for select to anon using (status in ('published', 'tentative', 'expired', 'withdrawn'));
create policy scholarships_authenticated_read on public.scholarships
  for select to authenticated using (
    status in ('published', 'tentative', 'expired', 'withdrawn')
    or private.has_role('editor') or private.has_role('admin')
  );

drop policy if exists courses_select_public_or_editor on public.courses;
create policy courses_anon_read on public.courses
  for select to anon using (status = 'published');
create policy courses_authenticated_read on public.courses
  for select to authenticated using (
    status = 'published' or private.has_role('editor') or private.has_role('admin')
  );
