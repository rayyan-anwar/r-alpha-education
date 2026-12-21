alter table public.editorial_review_requests drop constraint editorial_review_requests_table_name_check;
alter table public.editorial_review_requests add constraint editorial_review_requests_table_name_check
check(table_name=any(array['opportunities','scholarships','exam_events','courses','question_banks']));

create or replace function public.submit_question_bank_review(p_bank_id uuid)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare actor uuid:=auth.uid(); request_id uuid; question_count integer;
begin
 if actor is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.question_banks where id=p_bank_id and created_by=actor and status='draft' for update) then raise exception 'Owned draft bank not found'; end if;
 if not(private.has_role('admin') or private.has_role('editor') or (private.has_role('teacher') and exists(select 1 from public.teacher_profiles tp where tp.user_id=actor and tp.approved=true))) then raise exception 'Approved teacher or editor access required'; end if;
 select count(*) into question_count from public.question_items where bank_id=p_bank_id and created_by=actor and status='draft';
 if question_count=0 then raise exception 'Add at least one question before submitting'; end if;
 update public.question_items set status='in_review',updated_at=now() where bank_id=p_bank_id and created_by=actor and status='draft';
 update public.question_banks set status='in_review',updated_at=now() where id=p_bank_id;
 insert into public.editorial_review_requests(table_name,record_id,submitted_by) values('question_banks',p_bank_id,actor) returning id into request_id;
 return request_id;
end;$function$;
revoke all on function public.submit_question_bank_review(uuid) from public,anon;
grant execute on function public.submit_question_bank_review(uuid) to authenticated;

create or replace function public.submit_editorial_review(p_table_name text,p_record_id uuid)
returns uuid language plpgsql set search_path=''
as $function$
declare actor uuid:=auth.uid(); record_exists boolean; request_id uuid;
begin
 if actor is null or not(private.has_role('editor') or private.has_role('admin')) then raise exception 'editor role required'; end if;
 if p_table_name not in('opportunities','scholarships','exam_events','courses','question_banks') then raise exception 'unsupported editorial table'; end if;
 execute format('select exists(select 1 from public.%I where id=$1 and status=$2)',p_table_name) into record_exists using p_record_id,'draft';
 if not record_exists then raise exception 'draft record not found'; end if;
 insert into public.editorial_review_requests(table_name,record_id,submitted_by) values(p_table_name,p_record_id,actor) returning id into request_id;
 return request_id;
end;$function$;
revoke all on function public.submit_editorial_review(text,uuid) from public,anon;
grant execute on function public.submit_editorial_review(text,uuid) to authenticated;

create or replace function public.review_editorial_submission(p_request_id uuid,p_decision text,p_reviewer_note text default null)
returns void language plpgsql set search_path=''
as $function$
declare actor uuid:=auth.uid(); review_row public.editorial_review_requests%rowtype; affected integer; item_count integer; key_count integer;
begin
 if actor is null or not(private.has_role('editor') or private.has_role('admin')) then raise exception 'editor role required'; end if;
 if p_decision not in('approved','rejected') then raise exception 'invalid review decision'; end if;
 select * into review_row from public.editorial_review_requests where id=p_request_id and status='pending' for update;
 if not found then raise exception 'pending review not found'; end if;
 if review_row.submitted_by=actor then raise exception 'submitter cannot review own submission'; end if;
 update public.editorial_review_requests set status=p_decision,reviewed_by=actor,reviewed_at=now(),reviewer_note=nullif(left(coalesce(p_reviewer_note,''),1200),'') where id=p_request_id and status='pending';
 if p_decision='approved' then
  if review_row.table_name='courses' then
   update public.courses set status='published',reviewed_by=actor,reviewed_at=now(),published_at=now(),updated_at=now() where id=review_row.record_id and status='draft';
  elsif review_row.table_name in('opportunities','scholarships') then
   execute format('update public.%I set status=$1,reviewed_by=$2,reviewed_at=now(),verified_at=now(),updated_at=now() where id=$3 and status=$4',review_row.table_name) using 'published',actor,review_row.record_id,'draft';
  elsif review_row.table_name='question_banks' then
   select count(*) into item_count from public.question_items where bank_id=review_row.record_id and status='in_review';
   select count(*) into key_count from public.question_items qi join private.question_answer_keys ak on ak.question_id=qi.id where qi.bank_id=review_row.record_id and qi.status='in_review';
   if item_count=0 or item_count<>key_count then raise exception 'Question bank requires at least one question and an answer key for every question'; end if;
   update public.question_items set status='published',reviewed_by=actor,reviewed_at=now(),updated_at=now() where bank_id=review_row.record_id and status='in_review';
   update public.question_banks set status='published',reviewed_by=actor,reviewed_at=now(),published_at=now(),updated_at=now() where id=review_row.record_id and status='in_review';
  else
   update public.exam_events set status='published',reviewed_by=actor,reviewed_at=now(),verified_at=now() where id=review_row.record_id and status='draft';
  end if;
  get diagnostics affected=row_count;
  if affected<>1 then raise exception 'Draft changed or no longer available'; end if;
 elsif review_row.table_name='question_banks' then
  update public.question_items set status='draft',updated_at=now() where bank_id=review_row.record_id and status='in_review';
  update public.question_banks set status='draft',updated_at=now() where id=review_row.record_id and status='in_review';
 end if;
end;$function$;
revoke all on function public.review_editorial_submission(uuid,text,text) from public,anon;
grant execute on function public.review_editorial_submission(uuid,text,text) to authenticated;