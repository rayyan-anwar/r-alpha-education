drop function if exists public.admin_review_teacher_application(uuid, text);

create or replace function private.admin_review_teacher_application(
  application_id uuid,
  decision text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  application_record public.teacher_applications%rowtype;
  actor_id uuid;
begin
  actor_id := auth.uid();
  if actor_id is null or not private.has_role('admin') then
    raise exception 'Admin role required';
  end if;
  if decision not in ('approved', 'rejected') then
    raise exception 'Invalid decision';
  end if;

  select * into application_record
  from public.teacher_applications
  where id = application_id and status = 'pending'
  for update;

  if not found then
    raise exception 'Pending teacher application not found';
  end if;

  update public.teacher_applications
  set status = decision, reviewed_by = actor_id, reviewed_at = now()
  where id = application_id;

  if decision = 'approved' then
    insert into public.teacher_profiles (user_id, display_name, subjects, bio, approved, updated_at)
    values (
      application_record.user_id,
      application_record.display_name,
      array[application_record.subject],
      application_record.experience_summary,
      true,
      now()
    )
    on conflict (user_id) do update
      set display_name = excluded.display_name,
          subjects = excluded.subjects,
          bio = excluded.bio,
          approved = true,
          updated_at = now();

    insert into public.user_roles (user_id, role, granted_by)
    values (application_record.user_id, 'teacher', actor_id)
    on conflict (user_id, role) do nothing;
  end if;

  return true;
end;
$function$;

revoke all on function private.admin_review_teacher_application(uuid, text) from public, anon;
grant execute on function private.admin_review_teacher_application(uuid, text) to authenticated;

create or replace function public.admin_review_teacher_application(
  application_id uuid,
  decision text
)
returns boolean
language sql
security invoker
set search_path = ''
as $function$
  select private.admin_review_teacher_application(application_id, decision);
$function$;

revoke all on function public.admin_review_teacher_application(uuid, text) from public, anon;
grant execute on function public.admin_review_teacher_application(uuid, text) to authenticated;
