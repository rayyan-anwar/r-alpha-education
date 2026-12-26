-- Replace exposed SECURITY DEFINER exam-notice RPCs with invoker functions.
-- Editors/admins receive only the table access required by these RPCs, guarded by RLS.
grant select on public.exam_source_registry to authenticated;
grant select, update on public.exam_notice_candidates to authenticated;

drop policy if exists exam_source_registry_editor_select on public.exam_source_registry;
create policy exam_source_registry_editor_select
  on public.exam_source_registry for select to authenticated
  using (exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

drop policy if exists exam_notice_candidates_editor_select on public.exam_notice_candidates;
create policy exam_notice_candidates_editor_select
  on public.exam_notice_candidates for select to authenticated
  using (exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

drop policy if exists exam_notice_candidates_editor_update on public.exam_notice_candidates;
create policy exam_notice_candidates_editor_update
  on public.exam_notice_candidates for update to authenticated
  using (exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ))
  with check (exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

create or replace function public.list_exam_notice_candidates()
returns table (
  id uuid,
  authority_name text,
  authority_url text,
  title text,
  exam_name text,
  notice_type text,
  canonical_url text,
  extracted_dates jsonb,
  source_excerpt text,
  content_hash text,
  verification_status text,
  last_seen_at timestamptz
)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role in ('admin','editor')
  ) then
    raise exception 'editor access required' using errcode = '42501';
  end if;
  return query
  select c.id, s.authority_name, s.listing_url, c.title, c.exam_name,
         c.notice_type, c.canonical_url, c.extracted_dates, c.source_excerpt,
         c.content_hash, c.verification_status, c.last_seen_at
  from public.exam_notice_candidates c
  join public.exam_source_registry s on s.id = c.source_id
  where c.publication_status = 'not_published'
    and c.verification_status in ('pending_review','verified_official')
  order by c.last_seen_at desc
  limit 100;
end;
$$;

create or replace function public.review_exam_notice_candidate(
  p_candidate_id uuid,
  p_decision text,
  p_note text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role in ('admin','editor')
  ) then
    raise exception 'editor access required' using errcode = '42501';
  end if;
  if p_decision not in ('verified_official','rejected') then
    raise exception 'invalid candidate decision' using errcode = '22023';
  end if;
  update public.exam_notice_candidates
  set verification_status = p_decision,
      reviewed_by = (select auth.uid()),
      reviewed_at = now(),
      review_note = left(coalesce(p_note,''),1200)
  where id = p_candidate_id
    and publication_status = 'not_published'
    and verification_status in ('pending_review','verified_official');
  if not found then
    raise exception 'candidate not found or no longer reviewable' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.list_exam_notice_candidates() from public, anon;
revoke all on function public.review_exam_notice_candidate(uuid,text,text) from public, anon;
grant execute on function public.list_exam_notice_candidates() to authenticated;
grant execute on function public.review_exam_notice_candidate(uuid,text,text) to authenticated;

-- Avoid overlapping SELECT policies while retaining teacher-self and admin access.
drop policy if exists payroll_agreements_admin_all on public.payroll_agreements;
drop policy if exists payroll_agreements_teacher_read on public.payroll_agreements;
create policy payroll_agreements_read_own_or_admin
  on public.payroll_agreements for select to authenticated
  using (
    teacher_id = (select auth.uid())
    or exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin')
  );
create policy payroll_agreements_admin_insert
  on public.payroll_agreements for insert to authenticated
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));
create policy payroll_agreements_admin_update
  on public.payroll_agreements for update to authenticated
  using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'))
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));
create policy payroll_agreements_admin_delete
  on public.payroll_agreements for delete to authenticated
  using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));

drop policy if exists payroll_earnings_admin_all on public.payroll_earnings;
drop policy if exists payroll_earnings_teacher_read on public.payroll_earnings;
create policy payroll_earnings_read_own_or_admin
  on public.payroll_earnings for select to authenticated
  using (
    teacher_id = (select auth.uid())
    or exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin')
  );
create policy payroll_earnings_admin_insert
  on public.payroll_earnings for insert to authenticated
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));
create policy payroll_earnings_admin_update
  on public.payroll_earnings for update to authenticated
  using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'))
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));
create policy payroll_earnings_admin_delete
  on public.payroll_earnings for delete to authenticated
  using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));

drop policy if exists teacher_payslips_admin_all on public.teacher_payslips;
drop policy if exists teacher_payslips_teacher_read on public.teacher_payslips;
create policy teacher_payslips_read_own_or_admin
  on public.teacher_payslips for select to authenticated
  using (
    teacher_id = (select auth.uid())
    or exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin')
  );
create policy teacher_payslips_admin_insert
  on public.teacher_payslips for insert to authenticated
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));
create policy teacher_payslips_admin_update
  on public.teacher_payslips for update to authenticated
  using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'))
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));
create policy teacher_payslips_admin_delete
  on public.teacher_payslips for delete to authenticated
  using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));

-- Cover payroll foreign keys that were not indexed by the original payroll migration.
create index if not exists payroll_agreements_created_by_idx on public.payroll_agreements (created_by);
create index if not exists payroll_earnings_agreement_id_idx on public.payroll_earnings (agreement_id);
create index if not exists payroll_earnings_created_by_idx on public.payroll_earnings (created_by);
create index if not exists payroll_earnings_payslip_id_idx on public.payroll_earnings (payslip_id);
create index if not exists teacher_payslips_issued_by_idx on public.teacher_payslips (issued_by);
create index if not exists teacher_payslips_paid_by_idx on public.teacher_payslips (paid_by);
