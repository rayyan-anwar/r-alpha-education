alter table public.courses alter column enrollment_url drop not null;
alter table public.courses
  add constraint courses_paid_requires_secure_enrollment_url
  check (
    access_type <> 'paid'
    or (enrollment_url is not null and enrollment_url ~ '^https://')
  );
