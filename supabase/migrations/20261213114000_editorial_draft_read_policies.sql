-- Allow editors to review private drafts without adding duplicate permissive SELECT policies.

drop policy if exists opportunities_public_read on public.opportunities;
create policy opportunities_select_public_or_editor on public.opportunities
  for select to anon, authenticated using (
    status in ('published', 'tentative', 'expired', 'withdrawn')
    or (auth.uid() is not null and (private.has_role('editor') or private.has_role('admin')))
  );

drop policy if exists exam_events_public_read on public.exam_events;
create policy exam_events_select_public_or_editor on public.exam_events
  for select to anon, authenticated using (
    status = 'published'
    or (auth.uid() is not null and (private.has_role('editor') or private.has_role('admin')))
  );

drop policy if exists scholarships_public_read on public.scholarships;
create policy scholarships_select_public_or_editor on public.scholarships
  for select to anon, authenticated using (
    status in ('published', 'tentative', 'expired', 'withdrawn')
    or (auth.uid() is not null and (private.has_role('editor') or private.has_role('admin')))
  );

drop policy if exists courses_public_read on public.courses;
create policy courses_select_public_or_editor on public.courses
  for select to anon, authenticated using (
    status = 'published'
    or (auth.uid() is not null and (private.has_role('editor') or private.has_role('admin')))
  );
