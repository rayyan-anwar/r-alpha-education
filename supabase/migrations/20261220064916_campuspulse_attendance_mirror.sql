-- CampusPulse attendance mirror. Apply only to the R-Alpha Education project.
-- Source of truth remains CampusPulse; this table is a read-only reporting projection.
create table if not exists public.campuspulse_attendance_records (
  external_record_id uuid primary key,
  campuspulse_college_id uuid not null,
  external_student_id uuid not null,
  external_teacher_id uuid,
  student_user_id uuid references auth.users(id) on delete set null,
  teacher_user_id uuid references auth.users(id) on delete set null,
  student_name text not null,
  student_roll_number text,
  teacher_name text,
  class_name text not null,
  section text,
  subject text not null,
  status text not null check (status in ('present','absent','late','excused')),
  session_started_at timestamptz not null,
  checked_in_at timestamptz,
  source_updated_at timestamptz not null,
  synced_at timestamptz not null default now(),
  constraint campuspulse_attendance_checked_in_status
    check ((status in ('present','late') and checked_in_at is not null) or status in ('absent','excused'))
);

create index if not exists campuspulse_attendance_student_date_idx
  on public.campuspulse_attendance_records(student_user_id, session_started_at desc);
create index if not exists campuspulse_attendance_teacher_date_idx
  on public.campuspulse_attendance_records(teacher_user_id, session_started_at desc);
create index if not exists campuspulse_attendance_class_date_idx
  on public.campuspulse_attendance_records(campuspulse_college_id, class_name, session_started_at desc);

alter table public.campuspulse_attendance_records enable row level security;
revoke all on public.campuspulse_attendance_records from anon, authenticated;
grant select on public.campuspulse_attendance_records to authenticated;

drop policy if exists "students and assigned teachers read linked CampusPulse attendance" on public.campuspulse_attendance_records;
create policy "students and assigned teachers read linked CampusPulse attendance"
on public.campuspulse_attendance_records
for select
to authenticated
using (
  student_user_id = (select auth.uid())
  or teacher_user_id = (select auth.uid())
  or (select private.has_role('admin'))
);

comment on table public.campuspulse_attendance_records is
'Read-only, idempotently synced attendance projection from CampusPulse. CampusPulse remains the source of truth; student and teacher access is restricted to verified email-linked accounts.';
