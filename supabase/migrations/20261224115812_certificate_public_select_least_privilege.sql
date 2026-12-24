-- Limit anonymous certificate verification to the public display fields only.
-- Authenticated users retain owner/admin-scoped reads through RLS; writes remain RPC-controlled.
revoke all privileges on table public.certificates from anon;
revoke all privileges on table public.certificates from authenticated;
grant select on table public.certificates to authenticated;
grant select (
  certificate_number,
  verification_code,
  recipient_name,
  recipient_role,
  certificate_type,
  course_title,
  issued_at,
  revoked_at
) on table public.certificates to anon;
