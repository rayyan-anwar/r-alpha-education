-- Consolidate teacher profile update authorization without duplicate permissive UPDATE policies.
drop policy if exists teacher_profiles_admin_update on public.teacher_profiles;
drop policy if exists teacher_profiles_update_self_approved on public.teacher_profiles;
create policy teacher_profiles_update_admin_or_owner
  on public.teacher_profiles for update to authenticated
  using (
    private.has_role('admin')
    or (user_id = (select auth.uid()) and approved = true)
  )
  with check (
    private.has_role('admin')
    or (user_id = (select auth.uid()) and approved = true)
  );
