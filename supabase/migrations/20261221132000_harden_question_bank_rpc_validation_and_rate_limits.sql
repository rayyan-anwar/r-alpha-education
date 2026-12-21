CREATE OR REPLACE FUNCTION private.consume_api_rate_limit(p_bucket text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid := auth.uid();
  v_limit integer;
  v_window interval := interval '60 seconds';
  v_count integer;
begin
  if v_user_id is null then return false; end if;
  v_limit := case p_bucket
    when 'quiz_attempts' then 10
    when 'quiz_attempts_insert' then 10
    when 'question_bank_actions' then 30
    when 'question_bank_attempts' then 10
    when 'question_bank_authoring' then 30
    when 'question_bank_review' then 30
    when 'partner_question_review' then 10
    when 'passport' then 30
    when 'study_progress' then 60
    else null
  end;
  if v_limit is null then return false; end if;
  insert into private.api_rate_limits (user_id,bucket,window_started_at,request_count)
  values(v_user_id,p_bucket,now(),1)
  on conflict(user_id,bucket) do update set
    request_count=case when private.api_rate_limits.window_started_at<=now()-v_window then 1 else private.api_rate_limits.request_count+1 end,
    window_started_at=case when private.api_rate_limits.window_started_at<=now()-v_window then now() else private.api_rate_limits.window_started_at end
  returning request_count into v_count;
  return v_count<=v_limit;
end;
$function$;

CREATE OR REPLACE FUNCTION public.save_question_item(p_question_id uuid, p_bank_id uuid, p_catalog_node_id uuid, p_prompt text, p_question_type text, p_options jsonb, p_correct_answer jsonb, p_marks numeric DEFAULT 1, p_negative_marks numeric DEFAULT 0, p_difficulty text DEFAULT 'medium'::text, p_explanation text DEFAULT ''::text, p_source_type text DEFAULT 'original'::text, p_source_reference text DEFAULT NULL::text, p_source_url text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
declare
  v_user_id uuid := auth.uid();
  v_question_id uuid;
  v_authorized boolean;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if not private.consume_api_rate_limit('question_bank_authoring') then raise exception 'Question authoring rate limit exceeded'; end if;
  if p_prompt is null or char_length(trim(p_prompt)) = 0 or char_length(p_prompt) > 12000 then raise exception 'Question prompt is invalid'; end if;
  if p_question_type is null or p_question_type not in ('mcq','multiple_select','numeric','short_answer','descriptive','assertion_reason','coding','practical') then raise exception 'Unsupported question type'; end if;
  if p_marks is null or p_marks < 0 or p_marks > 100 or p_negative_marks is null or p_negative_marks < 0 or p_negative_marks > 100 then raise exception 'Question marks are outside the allowed range'; end if;
  if p_difficulty is null or p_difficulty not in ('easy','medium','hard') then raise exception 'Invalid question difficulty'; end if;
  if char_length(coalesce(p_explanation,'')) > 4000 or char_length(coalesce(p_source_reference,'')) > 500 or (p_source_url is not null and (char_length(p_source_url)>2048 or p_source_url !~ '^https://')) then raise exception 'Question metadata is invalid'; end if;
  if p_source_type is null or p_source_type not in ('original','official_pyq','teacher_created','licensed') then raise exception 'Invalid question source type'; end if;
  if jsonb_typeof(p_options) <> 'array' then raise exception 'Options must be a JSON array'; end if;
  if jsonb_array_length(p_options) > 20 then raise exception 'Options may contain at most 20 entries'; end if;
  if p_question_type = 'mcq' and (jsonb_array_length(p_options) < 2 or jsonb_array_length(p_options) > 8 or not exists(select 1 from jsonb_array_elements(p_options) opt where opt->>'label'=p_correct_answer->>'value')) then raise exception 'MCQ options must contain the correct answer'; end if;
  if not exists(select 1 from public.question_banks qb where qb.id=p_bank_id and qb.catalog_node_id=p_catalog_node_id) then raise exception 'Question bank and education category do not match'; end if;
  if p_correct_answer is null or jsonb_typeof(p_correct_answer) <> 'object' or not (p_correct_answer ? 'value') then raise exception 'Correct answer is required'; end if;
  if p_source_type = 'official_pyq' and (p_source_reference is null or trim(p_source_reference) = '' or p_source_url is null) then raise exception 'Official PYQs require a verifiable source reference and URL'; end if;

  select (
    private.has_role('admin') or private.has_role('editor')
    or (private.has_role('teacher')
      and exists (select 1 from public.teacher_profiles tp where tp.user_id = v_user_id and tp.approved = true)
      and exists (select 1 from public.question_banks qb where qb.id = p_bank_id and qb.created_by = v_user_id and qb.status in ('draft','in_review')))
  ) into v_authorized;
  if not coalesce(v_authorized,false) then raise exception 'Approved teacher or editor access required'; end if;

  if p_question_id is null then
    insert into public.question_items(bank_id,catalog_node_id,prompt,question_type,options,marks,negative_marks,difficulty,explanation,source_type,source_reference,source_url,status,created_by)
    values(p_bank_id,p_catalog_node_id,p_prompt,p_question_type,p_options,p_marks,p_negative_marks,p_difficulty,p_explanation,p_source_type,p_source_reference,p_source_url,'draft',v_user_id)
    returning id into v_question_id;
  else
    update public.question_items
      set prompt=p_prompt, catalog_node_id=p_catalog_node_id, question_type=p_question_type,
          options=p_options, marks=p_marks, negative_marks=p_negative_marks, difficulty=p_difficulty,
          explanation=p_explanation, source_type=p_source_type, source_reference=p_source_reference,
          source_url=p_source_url, updated_at=now()
    where id=p_question_id and bank_id=p_bank_id and created_by=v_user_id and status in ('draft','in_review')
    returning id into v_question_id;
    if v_question_id is null then raise exception 'Question not found or not editable'; end if;
  end if;

  insert into private.question_answer_keys(question_id,correct_answer,updated_at)
  values(v_question_id,p_correct_answer,now())
  on conflict(question_id) do update set correct_answer=excluded.correct_answer, updated_at=now();

  return v_question_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.submit_question_attempt(p_bank_id uuid, p_answers jsonb, p_duration_seconds integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
declare
  v_user_id uuid := auth.uid();
  v_total integer := 0;
  v_correct integer := 0;
  v_wrong integer := 0;
  v_unanswered integer := 0;
  v_score numeric(9,2) := 0;
  v_max_score numeric(9,2) := 0;
  v_feedback jsonb := '[]'::jsonb;
  v_attempt_id uuid;
  v_bank record;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if not private.consume_api_rate_limit('question_bank_attempts') then raise exception 'Practice attempt rate limit exceeded'; end if;
  if jsonb_typeof(p_answers) <> 'array' then raise exception 'Answers must be a JSON array'; end if;
  if jsonb_array_length(p_answers) > 200 or pg_column_size(p_answers) > 100000 then raise exception 'An attempt may contain at most 200 answers and 100 KB of answer data'; end if;
  if p_duration_seconds is null or p_duration_seconds < 0 or p_duration_seconds > 86400 then raise exception 'Invalid duration'; end if;
  select id,negative_marks,duration_minutes into v_bank from public.question_banks where id=p_bank_id and status='published';
  if not found then raise exception 'Published question bank not found'; end if;
  if v_bank.duration_minutes is not null and p_duration_seconds > (v_bank.duration_minutes * 60) + 30 then raise exception 'Submitted duration exceeds the published test time limit'; end if;
  if exists (
    select 1 from jsonb_array_elements(p_answers) a
    where not exists (select 1 from public.question_items qi where qi.id=(a->>'question_id')::uuid and qi.bank_id=p_bank_id and qi.status='published')
  ) then raise exception 'An answer references a question outside this published bank'; end if;
  if (select count(*) from jsonb_array_elements(p_answers) a) <> (select count(distinct a->>'question_id') from jsonb_array_elements(p_answers) a) then
    raise exception 'Duplicate question answers are not allowed';
  end if;

  select count(*),coalesce(sum(qi.marks),0) into v_total,v_max_score
  from public.question_items qi where qi.bank_id=p_bank_id and qi.status='published';
  if v_total=0 then raise exception 'This question bank has no published questions'; end if;

  select
    count(*) filter (where coalesce(a.answer->>'selected_option','')=coalesce(k.correct_answer->>'value','') and coalesce(a.answer ? 'selected_option',false)),
    count(*) filter (where coalesce(a.answer ? 'selected_option',false) and coalesce(a.answer->>'selected_option','')<>coalesce(k.correct_answer->>'value','')),
    count(*) filter (where not coalesce(a.answer ? 'selected_option',false))
  into v_correct,v_wrong,v_unanswered
  from public.question_items qi
  join private.question_answer_keys k on k.question_id=qi.id
  left join lateral (select value as answer from jsonb_array_elements(p_answers) value where value->>'question_id'=qi.id::text limit 1) a on true
  where qi.bank_id=p_bank_id and qi.status='published';

  select coalesce(sum(case
    when coalesce(a.answer->>'selected_option','')=coalesce(k.correct_answer->>'value','') and coalesce(a.answer ? 'selected_option',false) then qi.marks
    when coalesce(a.answer ? 'selected_option',false) then -qi.negative_marks
    else 0 end),0)
  into v_score
  from public.question_items qi
  join private.question_answer_keys k on k.question_id=qi.id
  left join lateral (select value as answer from jsonb_array_elements(p_answers) value where value->>'question_id'=qi.id::text limit 1) a on true
  where qi.bank_id=p_bank_id and qi.status='published';

  select coalesce(jsonb_agg(jsonb_build_object(
    'question_id',qi.id,'correct_answer',k.correct_answer,'selected_option',a.answer->>'selected_option',
    'is_correct',(a.answer->>'selected_option')=(k.correct_answer->>'value'),'explanation',qi.explanation
  ) order by qi.created_at,qi.id),'[]'::jsonb)
  into v_feedback
  from public.question_items qi
  join private.question_answer_keys k on k.question_id=qi.id
  left join lateral (select value as answer from jsonb_array_elements(p_answers) value where value->>'question_id'=qi.id::text limit 1) a on true
  where qi.bank_id=p_bank_id and qi.status='published';

  insert into public.question_attempts(user_id,bank_id,answers,score,max_score,correct_count,wrong_count,unanswered_count,duration_seconds,feedback)
  values(v_user_id,p_bank_id,p_answers,v_score,v_max_score,v_correct,v_wrong,v_unanswered,p_duration_seconds,v_feedback)
  returning id into v_attempt_id;

  return jsonb_build_object('attempt_id',v_attempt_id,'score',v_score,'max_score',v_max_score,
    'correct',v_correct,'wrong',v_wrong,'unanswered',v_unanswered,'total',v_total,'feedback',v_feedback);
end;
$function$;

CREATE OR REPLACE FUNCTION public.submit_question_bank_review(p_bank_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); bank_row public.question_banks%rowtype; request_id uuid; question_count integer;
begin
 if actor is null then raise exception 'Authentication required'; end if;
 if not private.consume_api_rate_limit('question_bank_review') then raise exception 'Question bank review submission rate limit exceeded'; end if;
 select * into bank_row from public.question_banks where id=p_bank_id and created_by=actor and status='draft' for update;
 if not found then raise exception 'Owned draft question bank not found'; end if;
 if not (private.has_role('admin') or private.has_role('editor') or (private.has_role('teacher') and exists(select 1 from public.teacher_profiles tp where tp.user_id=actor and tp.approved=true))) then raise exception 'Approved teacher or editor access required'; end if;
 select count(*) into question_count from public.question_items where bank_id=p_bank_id and created_by=actor and status='draft';
 if question_count=0 then raise exception 'Add at least one question before submitting'; end if;
 update public.question_items set status='in_review',updated_at=now() where bank_id=p_bank_id and created_by=actor and status='draft';
 update public.question_banks set status='in_review',updated_at=now() where id=p_bank_id;
 insert into public.editorial_review_requests(table_name,record_id,submitted_by) values('question_banks',p_bank_id,actor) returning id into request_id;
 return request_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.review_partner_question_submission(p_submission_id uuid, p_decision text, p_note text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); submission public.partner_question_submissions%rowtype; bank_id uuid; question jsonb; option_values jsonb; correct_value text; ordinal integer:=0; question_id uuid; bank_slug text; difficulty_value text;
begin
 if actor is null or not(private.has_role('admin') or private.has_role('editor')) then raise exception 'editor or admin role required'; end if;
 if not private.consume_api_rate_limit('partner_question_review') then raise exception 'Partner review rate limit exceeded'; end if;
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
  if jsonb_typeof(question->'options')<>'array' then raise exception 'Question options must be an array at question %',ordinal; end if;
  if jsonb_array_length(question->'options') not between 2 and 8 or coalesce(char_length(trim(question->>'prompt')),0)=0 or char_length(question->>'prompt')>12000 or char_length(coalesce(question->>'explanation',''))>4000 then raise exception 'Invalid question content at question %',ordinal; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',ord-1,'label',value)), '[]'::jsonb) into option_values
   from jsonb_array_elements_text(question->'options') with ordinality as opts(value,ord);
  correct_value:=question->>'correct_answer';
  if jsonb_typeof(question->'options')<>'array' or jsonb_array_length(question->'options')<2 or correct_value is null or not exists(select 1 from jsonb_array_elements_text(question->'options') as opt(value) where value=correct_value) then raise exception 'Invalid question or answer key at question %',ordinal; end if;
  difficulty_value:=case when question->>'difficulty' in ('easy','medium','hard') then question->>'difficulty' else 'medium' end;
  if not exists(select 1 from jsonb_array_elements_text(question->'options') opt where opt=correct_value) then raise exception 'Invalid answer key at question %',ordinal; end if;
  if coalesce(question->>'marks','1')::numeric not between 0 and 100 or coalesce(question->>'negative_marks','0')::numeric not between 0 and 100 then raise exception 'Invalid marks at question %',ordinal; end if;
  insert into public.question_items(bank_id,catalog_node_id,prompt,question_type,options,marks,negative_marks,difficulty,explanation,source_type,source_reference,source_url,status,created_by)
  values(bank_id,submission.catalog_node_id,question->>'prompt','mcq',option_values,coalesce((question->>'marks')::numeric,1),coalesce((question->>'negative_marks')::numeric,0),difficulty_value,coalesce(question->>'explanation',''),'licensed',submission.provider_name||' · '||submission.title,submission.source_url,'draft',actor)
  returning id into question_id;
  insert into private.question_answer_keys(question_id,correct_answer,updated_at) values(question_id,jsonb_build_object('value',correct_value),now()) on conflict(question_id) do update set correct_answer=excluded.correct_answer,updated_at=now();
  update public.question_items set status='published',reviewed_by=actor,reviewed_at=now(),updated_at=now() where id=question_id;
 end loop;
 update public.question_banks set status='published',updated_at=now() where id=bank_id;
 update public.partner_question_submissions set status='approved',reviewer_note=nullif(left(coalesce(p_note,''),1200),''),reviewed_by=actor,reviewed_at=now(),updated_at=now() where id=p_submission_id;
 return bank_id;
end;
$function$;
