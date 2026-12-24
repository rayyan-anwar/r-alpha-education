create table if not exists public.certificates (
 id uuid primary key default gen_random_uuid(), certificate_number text not null unique, verification_code uuid not null unique default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete restrict, recipient_name text not null,
 recipient_role text not null check(recipient_role in ('student','teacher')), certificate_type text not null check(certificate_type in ('course_completion','educator')),
 course_id uuid references public.courses(id) on delete restrict, course_title text, issued_at timestamptz not null default now(),
 issued_by uuid references auth.users(id), revoked_at timestamptz, revoked_by uuid references auth.users(id), revoke_reason text,
 constraint certificate_course_shape check((certificate_type='course_completion' and recipient_role='student' and course_id is not null and course_title is not null) or (certificate_type='educator' and recipient_role='teacher' and course_id is null)));
create unique index if not exists certificates_student_course_unique on public.certificates(user_id,course_id) where certificate_type='course_completion';
create unique index if not exists certificates_teacher_unique on public.certificates(user_id) where certificate_type='educator';
create index if not exists certificates_user_issued_idx on public.certificates(user_id,issued_at desc);
alter table public.certificates enable row level security;
create policy certificates_owner_read on public.certificates for select to authenticated using(user_id=(select auth.uid()) or private.has_role('admin'));
grant select on public.certificates to authenticated;revoke insert,update,delete on public.certificates from anon,authenticated;
create or replace function public.issue_student_certificate(enrollment_id uuid) returns table(id uuid,certificate_number text,verification_code uuid,recipient_name text,course_title text,issued_at timestamptz) language plpgsql security definer set search_path='' as $$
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
create or replace function public.issue_teacher_certificate() returns table(id uuid,certificate_number text,verification_code uuid,recipient_name text,course_title text,issued_at timestamptz) language plpgsql security definer set search_path='' as $$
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
create or replace function public.verify_certificate(code uuid) returns table(certificate_number text,recipient_name text,recipient_role text,certificate_type text,course_title text,issued_at timestamptz,revoked_at timestamptz) language sql stable security definer set search_path='' as $$ select c.certificate_number,c.recipient_name,c.recipient_role,c.certificate_type,c.course_title,c.issued_at,c.revoked_at from public.certificates c where c.verification_code=code $$;
revoke all on function public.issue_student_certificate(uuid) from public,anon;revoke all on function public.issue_teacher_certificate() from public,anon;revoke all on function public.verify_certificate(uuid) from public;
grant execute on function public.issue_student_certificate(uuid) to authenticated;grant execute on function public.issue_teacher_certificate() to authenticated;grant execute on function public.verify_certificate(uuid) to anon,authenticated;