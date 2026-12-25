create table if not exists public.payroll_agreements (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete restrict,
  compensation_model text not null check (compensation_model in ('fixed_monthly','per_lecture','revenue_share')),
  monthly_salary_inr numeric(12,2),
  per_lecture_rate_inr numeric(12,2),
  revenue_share_percent numeric(5,2),
  effective_from date not null,
  effective_to date,
  status text not null default 'draft' check (status in ('draft','active','ended')),
  terms text not null default '',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payroll_agreement_dates check (effective_to is null or effective_to >= effective_from),
  constraint payroll_agreement_amounts check (
    (compensation_model = 'fixed_monthly' and monthly_salary_inr > 0 and per_lecture_rate_inr is null and revenue_share_percent is null)
    or (compensation_model = 'per_lecture' and per_lecture_rate_inr > 0 and monthly_salary_inr is null and revenue_share_percent is null)
    or (compensation_model = 'revenue_share' and revenue_share_percent > 0 and revenue_share_percent <= 100 and monthly_salary_inr is null and per_lecture_rate_inr is null)
  ),
  constraint payroll_agreement_terms_length check (char_length(terms) <= 3000)
);
create index if not exists payroll_agreements_teacher_dates_idx on public.payroll_agreements (teacher_id, effective_from desc);

create table if not exists public.teacher_payslips (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete restrict,
  period_start date not null,
  period_end date not null,
  fixed_pay_inr numeric(12,2) not null default 0 check (fixed_pay_inr >= 0),
  variable_earnings_inr numeric(12,2) not null default 0 check (variable_earnings_inr >= 0),
  deductions_inr numeric(12,2) not null default 0 check (deductions_inr >= 0),
  gross_pay_inr numeric(12,2) not null check (gross_pay_inr >= 0),
  net_pay_inr numeric(12,2) not null check (net_pay_inr >= 0),
  status text not null default 'issued' check (status in ('issued','paid','void')),
  payment_reference text,
  payment_method text,
  paid_at timestamptz,
  paid_by uuid references auth.users(id),
  issued_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  constraint teacher_payslips_period_dates check (period_end >= period_start),
  constraint teacher_payslips_unique_period unique (teacher_id, period_start),
  constraint teacher_payslips_payment_reference_length check (payment_reference is null or char_length(payment_reference) <= 180)
);
create index if not exists teacher_payslips_teacher_period_idx on public.teacher_payslips (teacher_id, period_start desc);

create table if not exists public.payroll_earnings (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete restrict,
  agreement_id uuid not null references public.payroll_agreements(id) on delete restrict,
  earning_type text not null check (earning_type in ('lecture','revenue','bonus','deduction')),
  description text not null check (char_length(description) between 2 and 300),
  pay_period_start date not null,
  units numeric(10,2) not null default 1 check (units > 0),
  unit_rate_inr numeric(12,2),
  revenue_base_inr numeric(12,2),
  amount_inr numeric(12,2) not null check (amount_inr > 0),
  approval_status text not null default 'approved' check (approval_status in ('pending','approved','rejected')),
  payslip_id uuid references public.teacher_payslips(id) on delete restrict,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  constraint payroll_earnings_period_first_day check (extract(day from pay_period_start) = 1)
);
create index if not exists payroll_earnings_teacher_period_idx on public.payroll_earnings (teacher_id, pay_period_start desc, payslip_id);

alter table public.payroll_agreements enable row level security;
alter table public.teacher_payslips enable row level security;
alter table public.payroll_earnings enable row level security;

create policy payroll_agreements_teacher_read on public.payroll_agreements
  for select to authenticated using (teacher_id = (select auth.uid()));
create policy payroll_agreements_admin_all on public.payroll_agreements
  for all to authenticated using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'))
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));

create policy teacher_payslips_teacher_read on public.teacher_payslips
  for select to authenticated using (teacher_id = (select auth.uid()));
create policy teacher_payslips_admin_all on public.teacher_payslips
  for all to authenticated using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'))
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));

create policy payroll_earnings_teacher_read on public.payroll_earnings
  for select to authenticated using (teacher_id = (select auth.uid()));
create policy payroll_earnings_admin_all on public.payroll_earnings
  for all to authenticated using (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'))
  with check (exists (select 1 from public.user_roles r where r.user_id = (select auth.uid()) and r.role = 'admin'));

revoke all on public.payroll_agreements, public.teacher_payslips, public.payroll_earnings from anon;
grant select, insert, update, delete on public.payroll_agreements, public.payroll_earnings to authenticated;
grant select, update on public.teacher_payslips to authenticated;

create or replace function public.generate_teacher_payslip(p_teacher_id uuid, p_period_start date, p_period_end date)
returns uuid
language plpgsql
security definer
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
