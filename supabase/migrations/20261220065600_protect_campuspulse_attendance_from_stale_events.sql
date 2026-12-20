-- Protect the mirror from an older retried event overwriting a newer attendance correction.
create or replace function private.keep_latest_campuspulse_attendance_event()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if new.source_updated_at < old.source_updated_at then
    return old;
  end if;
  return new;
end;
$function$;
revoke all on function private.keep_latest_campuspulse_attendance_event() from public, anon, authenticated;

drop trigger if exists campuspulse_attendance_latest_event on public.campuspulse_attendance_records;
create trigger campuspulse_attendance_latest_event
before update on public.campuspulse_attendance_records
for each row execute function private.keep_latest_campuspulse_attendance_event();
