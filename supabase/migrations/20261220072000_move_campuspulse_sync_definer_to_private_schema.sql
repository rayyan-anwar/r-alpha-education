-- Keep the SECURITY DEFINER implementation outside the exposed API schema.
alter function public.sync_campuspulse_attendance(text,jsonb) set schema private;
alter function private.sync_campuspulse_attendance(text,jsonb) rename to sync_campuspulse_attendance_private;

revoke all on function private.sync_campuspulse_attendance_private(text,jsonb) from public, authenticated;
grant usage on schema private to anon;
grant execute on function private.sync_campuspulse_attendance_private(text,jsonb) to anon;

create or replace function public.sync_campuspulse_attendance(p_secret text, p_records jsonb)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.sync_campuspulse_attendance_private(p_secret,p_records);
$function$;
revoke all on function public.sync_campuspulse_attendance(text,jsonb) from public, authenticated;
grant execute on function public.sync_campuspulse_attendance(text,jsonb) to anon;
