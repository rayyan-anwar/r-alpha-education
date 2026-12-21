-- Retain private, verified-email link metadata so attendance history can be backfilled
-- when a student later creates a R-Alpha account or a teacher role is approved.
create table if not exists private.campuspulse_member_email_links (
  campuspulse_college_id uuid not null,
  member_type text not null check (member_type in ('student','teacher')),
  external_member_id uuid not null,
  email text not null,
  primary key (campuspulse_college_id, member_type, external_member_id)
);
revoke all on private.campuspulse_member_email_links from public, anon, authenticated;

create or replace function private.link_campuspulse_attendance_user(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_email text;
  v_count integer := 0;
  v_changed integer := 0;
  v_is_teacher boolean;
begin
  select lower(email) into v_email
  from auth.users
  where id = p_user_id and email_confirmed_at is not null;

  if v_email is null then return 0; end if;

  update public.campuspulse_attendance_records attendance
  set student_user_id = p_user_id
  from private.campuspulse_member_email_links identity
  where identity.campuspulse_college_id = attendance.campuspulse_college_id
    and identity.member_type = 'student'
    and identity.external_member_id = attendance.external_student_id
    and lower(identity.email) = v_email
    and attendance.student_user_id is distinct from p_user_id;
  get diagnostics v_changed = row_count;
  v_count := v_count + v_changed;

  select exists (
    select 1 from public.user_roles
    where user_id = p_user_id and role = 'teacher'
  ) into v_is_teacher;

  if v_is_teacher then
    update public.campuspulse_attendance_records attendance
    set teacher_user_id = p_user_id
    from private.campuspulse_member_email_links identity
    where identity.campuspulse_college_id = attendance.campuspulse_college_id
      and identity.member_type = 'teacher'
      and identity.external_member_id = attendance.external_teacher_id
      and lower(identity.email) = v_email
      and attendance.teacher_user_id is distinct from p_user_id;
    get diagnostics v_changed = row_count;
    v_count := v_count + v_changed;
  else
    update public.campuspulse_attendance_records
    set teacher_user_id = null
    where teacher_user_id = p_user_id;
  end if;

  return v_count;
end;
$function$;
revoke all on function private.link_campuspulse_attendance_user(uuid) from public, anon, authenticated;

create or replace function private.link_campuspulse_attendance_after_auth_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  perform private.link_campuspulse_attendance_user(new.id);
  return new;
end;
$function$;
revoke all on function private.link_campuspulse_attendance_after_auth_change() from public, anon, authenticated;

drop trigger if exists campuspulse_attendance_link_after_auth_change on auth.users;
create trigger campuspulse_attendance_link_after_auth_change
after insert or update of email, email_confirmed_at on auth.users
for each row execute function private.link_campuspulse_attendance_after_auth_change();

create or replace function private.link_campuspulse_attendance_after_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  perform private.link_campuspulse_attendance_user(new.user_id);
  return new;
end;
$function$;
revoke all on function private.link_campuspulse_attendance_after_role_change() from public, anon, authenticated;

drop trigger if exists campuspulse_attendance_link_after_role_change on public.user_roles;
create trigger campuspulse_attendance_link_after_role_change
after insert or update of role on public.user_roles
for each row execute function private.link_campuspulse_attendance_after_role_change();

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
  union all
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
