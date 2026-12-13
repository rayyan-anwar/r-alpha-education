alter table public.teacher_applications
  add column if not exists display_name text not null default '';

create index if not exists teacher_applications_status_idx
  on public.teacher_applications(status, submitted_at desc);
