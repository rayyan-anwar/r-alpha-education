create or replace function public.review_partner_question_submission(p_submission_id uuid,p_decision text,p_note text default null)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare actor uuid:=auth.uid(); submission public.partner_question_submissions%rowtype; bank_id uuid; question jsonb; option_values jsonb; correct_value text; ordinal integer:=0; question_id uuid; bank_slug text; difficulty_value text;
begin
 if actor is null or not(private.has_role('admin') or private.has_role('editor')) then raise exception 'editor or admin role required'; end if;
 if p_decision not in ('approved','rejected') then raise exception 'invalid decision'; end if;
 select * into submission from public.partner_question_submissions where id=p_submission_id and status in ('pending','in_review') for update;
 if not found then raise exception 'pending partner submission not found'; end if;
 if submission.submitted_by=actor then raise exception 'submitter cannot review own questions'; end if;
 if p_decision='rejected' then
  update public.partner_question_submissions set status='rejected',reviewer_note=nullif(left(coalesce(p_note,''),1200),''),reviewed_by=actor,reviewed_at=now(),updated_at=now() where id=p_submission_id;
  return null;
 end if;
 bank_slug:='partner-'||replace(submission.id::text,'-','');
 insert into public.question_banks(catalog_node_id,title,slug,description,question_mode,difficulty,status,created_by,reviewed_by,reviewed_at,published_at)
 values(submission.catalog_node_id,submission.title,bank_slug,'Provider-contributed questions from '||submission.provider_name||'. Reproduced under declared permission/licence.','mcq','mixed','draft',actor,actor,now(),now())
 returning id into bank_id;
 for question in select value from jsonb_array_elements(submission.questions)
 loop
  ordinal:=ordinal+1;
  select coalesce(jsonb_agg(jsonb_build_object('id',ord-1,'label',value)), '[]'::jsonb) into option_values
   from jsonb_array_elements_text(question->'options') with ordinality as opts(value,ord);
  correct_value:=question->>'correct_answer';
  if jsonb_typeof(question->'options')<>'array' or jsonb_array_length(question->'options')<2 or correct_value is null or not exists(select 1 from jsonb_array_elements_text(question->'options') as opt(value) where value=correct_value) then raise exception 'Invalid question or answer key at question %',ordinal; end if;
  difficulty_value:=case when question->>'difficulty' in ('easy','medium','hard') then question->>'difficulty' else 'medium' end;
  question_id:=public.save_question_item(null,bank_id,submission.catalog_node_id,question->>'prompt','mcq',option_values,jsonb_build_object('value',correct_value),coalesce((question->>'marks')::numeric,1),coalesce((question->>'negative_marks')::numeric,0),difficulty_value,coalesce(question->>'explanation',''),'licensed',submission.provider_name||' · '||submission.title,submission.source_url);
  update public.question_items set status='published',reviewed_by=actor,reviewed_at=now(),updated_at=now() where id=question_id;
 end loop;
 update public.question_banks set status='published',updated_at=now() where id=bank_id;
 update public.partner_question_submissions set status='approved',reviewer_note=nullif(left(coalesce(p_note,''),1200),''),reviewed_by=actor,reviewed_at=now(),updated_at=now() where id=p_submission_id;
 return bank_id;
end;
$function$;
revoke all on function public.review_partner_question_submission(uuid,text,text) from public,anon;
grant execute on function public.review_partner_question_submission(uuid,text,text) to authenticated;
