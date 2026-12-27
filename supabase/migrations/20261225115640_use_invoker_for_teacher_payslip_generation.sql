grant select, insert, update on public.teacher_payslips to authenticated;

create or replace function public.generate_teacher_payslip(p_teacher_id uuid, p_period_start date, p_period_end date)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_payslip_id uuid;
  v_fixed numeric(12,2) := 0;
  v_variable numeric(12,2) := 0;
  v_deductions numeric(12,2) := 0;
begin
  if not exists (
    select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role = 'admin'
  ) then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  if p_teacher_id is null or p_period_start is null or p_period_end is null
     or extract(day from p_period_start) <> 1
     or p_period_end <> (date_trunc('month', p_period_start::timestamp) + interval '1 month - 1 day')::date then
    raise exception 'invalid payroll period' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.teacher_profiles tp
    where tp.user_id = p_teacher_id and tp.approved = true
  ) then
    raise exception 'teacher is not approved' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_teacher_id::text || ':' || p_period_start::text, 0));

  if exists (select 1 from public.teacher_payslips s where s.teacher_id = p_teacher_id and s.period_start = p_period_start) then
    raise exception 'payslip already exists for this teacher and month' using errcode = '23505';
  end if;

  select coalesce(sum(a.monthly_salary_inr), 0) into v_fixed
  from public.payroll_agreements a
  where a.teacher_id = p_teacher_id
    and a.compensation_model = 'fixed_monthly'
    and a.status = 'active'
    and a.effective_from <= p_period_end
    and (a.effective_to is null or a.effective_to >= p_period_start);

  select
    coalesce(sum(case when e.earning_type <> 'deduction' then e.amount_inr else 0 end), 0),
    coalesce(sum(case when e.earning_type = 'deduction' then e.amount_inr else 0 end), 0)
  into v_variable, v_deductions
  from public.payroll_earnings e
  where e.teacher_id = p_teacher_id
    and e.pay_period_start = p_period_start
    and e.approval_status = 'approved'
    and e.payslip_id is null;

  if v_fixed = 0 and v_variable = 0 and v_deductions = 0 then
    raise exception 'no active fixed agreement or approved earning entries for this period' using errcode = 'P0002';
  end if;

  insert into public.teacher_payslips (
    teacher_id, period_start, period_end, fixed_pay_inr,
    variable_earnings_inr, deductions_inr, gross_pay_inr, net_pay_inr, issued_by
  ) values (
    p_teacher_id, p_period_start, p_period_end, v_fixed,
    v_variable, v_deductions, v_fixed + v_variable,
    greatest(0, v_fixed + v_variable - v_deductions), (select auth.uid())
  ) returning id into v_payslip_id;

  update public.payroll_earnings
  set payslip_id = v_payslip_id
  where teacher_id = p_teacher_id
    and pay_period_start = p_period_start
    and approval_status = 'approved'
    and payslip_id is null;

  return v_payslip_id;
end;
$$;

revoke all on function public.generate_teacher_payslip(uuid,date,date) from public, anon;
grant execute on function public.generate_teacher_payslip(uuid,date,date) to authenticated;
