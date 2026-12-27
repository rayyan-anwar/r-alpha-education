create or replace function public.link_coaching_student(p_centre_id uuid)
returns boolean language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare v_user_id uuid := auth.uid(); v_email text;
begin
  if v_user_id is null then return false; end if;
  select lower(email) into v_email from auth.users where id=v_user_id;
  if v_email is null then return false; end if;
  update public.coaching_students s set student_user_id=v_user_id
  from public.coaching_centres c
  where s.centre_id=p_centre_id and s.centre_id=c.id
    and c.verification_status='verified' and c.publication_status='published'
    and lower(s.email)=v_email and (s.student_user_id is null or s.student_user_id=v_user_id);
  return found;
end;
$$;
revoke all on function public.link_coaching_student(uuid) from public;
grant execute on function public.link_coaching_student(uuid) to authenticated;