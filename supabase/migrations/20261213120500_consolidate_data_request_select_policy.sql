drop policy if exists user_data_requests_select_own on public.user_data_requests;
drop policy if exists user_data_requests_admin_select on public.user_data_requests;
create policy user_data_requests_select_own_or_admin on public.user_data_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or private.has_role('admin'));
