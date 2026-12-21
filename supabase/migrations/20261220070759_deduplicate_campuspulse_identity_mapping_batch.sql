-- Recreate the sync RPC with de-duplicated identity rows per batch.
create or replace function public.sync_campuspulse_attendance(p_secret text, p_records jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_secret text;
  v_count integer;
begin
  select decrypted_secret into v_secret
  from vault.decrypted_secrets
  where name = 'r_alpha_campuspulse_sync_secret'
  order by created_at desc
  limit 1;

  if v_secret is null or p_secret is null or length(p_secret) < 32 or p_secret <> v_secret then
    raise exception 'Invalid CampusPulse integration credential' using errcode = '28000';
  end if;

  if jsonb_typeof(p_records) <> 'array'
     or jsonb_array_length(p_records) < 1
     or jsonb_array_length(p_records) > 100 then
    raise exception 'Send between 1 and 100 attendance records';
  end if;

  insert into private.campuspulse_member_email_links(
    campuspulse_college_id,member_type,external_member_id,email
  )
  select campuspulse_college_id,'student',external_student_id,lower(student_email)
  from jsonb_to_recordset(p_records) as item(
    campuspulse_college_id uuid,
    external_student_id uuid,
    student_email text
  )
  union
  select campuspulse_college_id,'teacher',external_teacher_id,lower(teacher_email)
  from jsonb_to_recordset(p_records) as item(
    campuspulse_college_id uuid,
    external_teacher_id uuid,
    teacher_email text
  )
  where external_teacher_id is not null and teacher_email is not null
  on conflict (campuspulse_college_id,member_type,external_member_id)
  do update set email = excluded.email;

  with incoming as (
    select *
    from jsonb_to_recordset(p_records) as item(
      external_record_id uuid,
      campuspulse_college_id uuid,
      external_student_id uuid,
      external_teacher_id uuid,
      student_email text,
      teacher_email text,
      student_name text,
      student_roll_number text,
      teacher_name text,
      class_name text,
      section text,
      subject text,
      status text,
      session_started_at timestamptz,
      checked_in_at timestamptz,
      source_updated_at timestamptz,
      synced_at timestamptz
    )
  ),
  linked as (
    select
      item.*,
      student.id as student_user_id,
      case
        when teacher.id is not null and exists (
          select 1 from public.user_roles role
          where role.user_id = teacher.id and role.role = 'teacher'
        ) then teacher.id
        else null
      end as teacher_user_id
    from incoming item
    left join auth.users student
      on lower(student.email) = lower(item.student_email)
     and student.email_confirmed_at is not null
    left join auth.users teacher
      on item.teacher_email is not null
     and lower(teacher.email) = lower(item.teacher_email)
     and teacher.email_confirmed_at is not null
  )
  insert into public.campuspulse_attendance_records(
    external_record_id,campuspulse_college_id,external_student_id,external_teacher_id,
    student_user_id,teacher_user_id,student_name,student_roll_number,teacher_name,
    class_name,section,subject,status,session_started_at,checked_in_at,
    source_updated_at,synced_at
  )
  select
    external_record_id,campuspulse_college_id,external_student_id,external_teacher_id,
    student_user_id,teacher_user_id,student_name,student_roll_number,teacher_name,
    class_name,section,subject,status,session_started_at,checked_in_at,
    source_updated_at,coalesce(synced_at,now())
  from linked
  on conflict (external_record_id) do update set
    campuspulse_college_id = excluded.campuspulse_college_id,
    external_student_id = excluded.external_student_id,
    external_teacher_id = excluded.external_teacher_id,
    student_user_id = excluded.student_user_id,
    teacher_user_id = excluded.teacher_user_id,
    student_name = excluded.student_name,
    student_roll_number = excluded.student_roll_number,
    teacher_name = excluded.teacher_name,
    class_name = excluded.class_name,
    section = excluded.section,
    subject = excluded.subject,
    status = excluded.status,
    session_started_at = excluded.session_started_at,
    checked_in_at = excluded.checked_in_at,
    source_updated_at = excluded.source_updated_at,
    synced_at = excluded.synced_at
  where excluded.source_updated_at >= public.campuspulse_attendance_records.source_updated_at;

  get diagnostics v_count = row_count;
  return jsonb_build_object('accepted', v_count);
end;
$function$;

revoke all on function public.sync_campuspulse_attendance(text,jsonb) from public, authenticated;
grant execute on function public.sync_campuspulse_attendance(text,jsonb) to anon;
