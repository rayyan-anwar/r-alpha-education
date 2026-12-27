revoke all on public.payroll_agreements, public.teacher_payslips, public.payroll_earnings from anon, authenticated;
grant select, insert, update on public.payroll_agreements to authenticated;
grant select, insert, update on public.teacher_payslips to authenticated;
grant select, insert, update on public.payroll_earnings to authenticated;
