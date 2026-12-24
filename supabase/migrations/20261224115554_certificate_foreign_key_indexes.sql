-- Add indexes for certificate foreign keys flagged by the Supabase performance advisor.
-- Partial indexes keep rows with no associated course/issuer/revoker out of the index.
create index if not exists certificates_course_id_idx
  on public.certificates (course_id)
  where course_id is not null;

create index if not exists certificates_issued_by_idx
  on public.certificates (issued_by)
  where issued_by is not null;

create index if not exists certificates_revoked_by_idx
  on public.certificates (revoked_by)
  where revoked_by is not null;
