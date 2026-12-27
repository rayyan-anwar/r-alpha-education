drop policy if exists coaching_students_email_link_read on public.coaching_students;
create policy coaching_students_email_link_read
on public.coaching_students
for select
to authenticated
using (
  lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  and (student_user_id is null or student_user_id = (select auth.uid()))
);

drop policy if exists coaching_students_email_link_update on public.coaching_students;
create policy coaching_students_email_link_update
on public.coaching_students
for update
to authenticated
using (
  lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  and (student_user_id is null or student_user_id = (select auth.uid()))
)
with check (
  lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  and student_user_id = (select auth.uid())
);

create or replace function public.link_coaching_student(p_centre_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = public, auth, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if v_user_id is null or v_email = '' then
    return false;
  end if;

  update public.coaching_students s
  set student_user_id = v_user_id
  from public.coaching_centres c
  where s.centre_id = p_centre_id
    and s.centre_id = c.id
    and c.verification_status = 'verified'
    and c.publication_status = 'published'
    and lower(s.email) = v_email
    and (s.student_user_id is null or s.student_user_id = v_user_id);

  return found;
end;
$function$;

revoke all on function public.link_coaching_student(uuid) from public, anon;
grant execute on function public.link_coaching_student(uuid) to authenticated, service_role;
