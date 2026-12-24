create or replace function private.issue_student_certificate(enrollment_id uuid)
returns table(id uuid,certificate_number text,verification_code uuid,recipient_name text,course_title text,issued_at timestamptz)
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); nm text; cid uuid; title text; rec public.certificates%rowtype; num text;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 select p.display_name,e.course_id,c.title into nm,cid,title from public.course_enrollments e join public.courses c on c.id=e.course_id left join public.profiles p on p.id=e.user_id where e.id=enrollment_id and e.user_id=uid and e.status='completed';
 if cid is null then raise exception 'Course completion is not verified'; end if;
 select * into rec from public.certificates where user_id=uid and course_id=cid and certificate_type='course_completion';
 if found then return query select rec.id,rec.certificate_number,rec.verification_code,rec.recipient_name,rec.course_title,rec.issued_at;return;end if;
 num:='RAL-EDU-'||to_char(now(),'YYYYMM')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 insert into public.certificates(certificate_number,user_id,recipient_name,recipient_role,certificate_type,course_id,course_title,issued_by) values(num,uid,coalesce(nullif(nm,''),'R-Alpha Learner'),'student','course_completion',cid,title,uid) returning * into rec;
 return query select rec.id,rec.certificate_number,rec.verification_code,rec.recipient_name,rec.course_title,rec.issued_at;
end $$;
create or replace function private.issue_teacher_certificate()
returns table(id uuid,certificate_number text,verification_code uuid,recipient_name text,course_title text,issued_at timestamptz)
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); nm text; rec public.certificates%rowtype; num text;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.user_roles where user_id=uid and role='teacher') or not exists(select 1 from public.teacher_profiles where user_id=uid and approved=true) or not exists(select 1 from public.courses where instructor_id=uid and status='published') then raise exception 'Teacher certificate eligibility is not met';end if;
 select display_name into nm from public.teacher_profiles where user_id=uid and approved=true;
 select * into rec from public.certificates where user_id=uid and certificate_type='educator';
 if found then return query select rec.id,rec.certificate_number,rec.verification_code,rec.recipient_name,'Verified educator'::text,rec.issued_at;return;end if;
 num:='RAL-EDU-'||to_char(now(),'YYYYMM')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 insert into public.certificates(certificate_number,user_id,recipient_name,recipient_role,certificate_type,issued_by) values(num,uid,coalesce(nullif(nm,''),'R-Alpha Educator'),'teacher','educator',uid) returning * into rec;
 return query select rec.id,rec.certificate_number,rec.verification_code,rec.recipient_name,'Verified educator'::text,rec.issued_at;
end $$;
revoke all on function private.issue_student_certificate(uuid) from public,anon;revoke all on function private.issue_teacher_certificate() from public,anon;
grant execute on function private.issue_student_certificate(uuid) to authenticated;grant execute on function private.issue_teacher_certificate() to authenticated;
create or replace function public.issue_student_certificate(enrollment_id uuid) returns table(id uuid,certificate_number text,verification_code uuid,recipient_name text,course_title text,issued_at timestamptz) language sql security invoker set search_path='' as $$ select * from private.issue_student_certificate(enrollment_id) $$;
create or replace function public.issue_teacher_certificate() returns table(id uuid,certificate_number text,verification_code uuid,recipient_name text,course_title text,issued_at timestamptz) language sql security invoker set search_path='' as $$ select * from private.issue_teacher_certificate() $$;
revoke all on function public.issue_student_certificate(uuid) from public,anon;revoke all on function public.issue_teacher_certificate() from public,anon;
grant execute on function public.issue_student_certificate(uuid) to authenticated;grant execute on function public.issue_teacher_certificate() to authenticated;
drop function if exists public.verify_certificate(uuid);
drop policy if exists certificates_public_verify on public.certificates;
create policy certificates_public_verify on public.certificates for select to anon using(true);
grant select(certificate_number,verification_code,recipient_name,recipient_role,certificate_type,course_title,issued_at,revoked_at) on public.certificates to anon;
