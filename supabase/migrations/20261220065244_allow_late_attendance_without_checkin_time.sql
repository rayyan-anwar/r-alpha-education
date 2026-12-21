alter table public.campuspulse_attendance_records
  drop constraint if exists campuspulse_attendance_checked_in_status;
alter table public.campuspulse_attendance_records
  add constraint campuspulse_attendance_checked_in_status
  check ((status = 'present' and checked_in_at is not null)
    or status in ('absent','late','excused'));
