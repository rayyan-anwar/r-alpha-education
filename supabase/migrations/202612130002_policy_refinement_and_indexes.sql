-- R-Alpha Education policy refinement and FK indexes.
-- Split management policies by action to avoid duplicate permissive SELECT paths.

drop policy if exists sources_editor_manage on public.sources;
create policy sources_editor_insert on public.sources for insert to authenticated
  with check (private.has_role('editor') or private.has_role('admin'));
create policy sources_editor_update on public.sources for update to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));
create policy sources_editor_delete on public.sources for delete to authenticated
  using (private.has_role('editor') or private.has_role('admin'));

drop policy if exists opportunities_editor_manage on public.opportunities;
create policy opportunities_editor_insert on public.opportunities for insert to authenticated
  with check (private.has_role('editor') or private.has_role('admin'));
create policy opportunities_editor_update on public.opportunities for update to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));
create policy opportunities_editor_delete on public.opportunities for delete to authenticated
  using (private.has_role('editor') or private.has_role('admin'));

drop policy if exists exam_events_editor_manage on public.exam_events;
create policy exam_events_editor_insert on public.exam_events for insert to authenticated
  with check (private.has_role('editor') or private.has_role('admin'));
create policy exam_events_editor_update on public.exam_events for update to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));
create policy exam_events_editor_delete on public.exam_events for delete to authenticated
  using (private.has_role('editor') or private.has_role('admin'));

drop policy if exists teacher_profiles_admin_manage on public.teacher_profiles;
create policy teacher_profiles_admin_insert on public.teacher_profiles for insert to authenticated
  with check (private.has_role('admin'));
create policy teacher_profiles_admin_update on public.teacher_profiles for update to authenticated
  using (private.has_role('admin')) with check (private.has_role('admin'));
create policy teacher_profiles_admin_delete on public.teacher_profiles for delete to authenticated
  using (private.has_role('admin'));

create index if not exists opportunities_source_id_idx on public.opportunities(source_id);
create index if not exists opportunities_reviewed_by_idx on public.opportunities(reviewed_by);
create index if not exists exam_events_source_id_idx on public.exam_events(source_id);
create index if not exists exam_events_reviewed_by_idx on public.exam_events(reviewed_by);
create index if not exists opportunity_applications_opportunity_id_idx on public.opportunity_applications(opportunity_id);
create index if not exists teacher_applications_user_id_idx on public.teacher_applications(user_id);
create index if not exists teacher_applications_reviewed_by_idx on public.teacher_applications(reviewed_by);
create index if not exists user_roles_granted_by_idx on public.user_roles(granted_by);
