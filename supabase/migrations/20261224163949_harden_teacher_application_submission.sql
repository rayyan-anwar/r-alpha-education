-- Prevent applicants from forging review metadata or manipulating the review queue.
-- The only client-writable fields are the applicant's own application details.
drop policy if exists teacher_application_submit_own on public.teacher_applications;
create policy teacher_application_submit_own
  on public.teacher_applications
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
  );

-- Keep the applicant-facing API limited to reading permitted rows and submitting
-- a new pending application. Review state is changed only by the admin-only RPC.
revoke all on table public.teacher_applications from anon, authenticated;
grant select on table public.teacher_applications to authenticated;
grant insert (
  user_id,
  display_name,
  subject,
  experience_summary,
  credentials_url
) on table public.teacher_applications to authenticated;
