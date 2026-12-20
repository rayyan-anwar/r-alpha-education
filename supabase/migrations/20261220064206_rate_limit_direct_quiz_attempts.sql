-- Apply a database-level attempt limit so direct REST inserts cannot bypass the API limiter.
create or replace function private.consume_api_rate_limit(p_bucket text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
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
    when 'passport' then 30
    when 'study_progress' then 60
    else null
  end;
  if v_limit is null then return false; end if;
  insert into private.api_rate_limits (user_id, bucket, window_started_at, request_count)
  values (v_user_id, p_bucket, now(), 1)
  on conflict (user_id, bucket) do update set
    request_count = case when private.api_rate_limits.window_started_at <= now() - v_window then 1 else private.api_rate_limits.request_count + 1 end,
    window_started_at = case when private.api_rate_limits.window_started_at <= now() - v_window then now() else private.api_rate_limits.window_started_at end
  returning request_count into v_count;
  return v_count <= v_limit;
end;
$function$;

create or replace function private.compute_quiz_attempt_score()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  quiz_config private.quiz_configs%rowtype;
  question_row record;
  submitted_answer jsonb;
  chosen_answer integer;
  correct_count integer;
  wrong_count integer;
  unanswered_count integer;
  section_results jsonb;
  key_count integer;
  min_index integer;
  max_index integer;
begin
  if auth.uid() is null or new.user_id <> auth.uid() then
    raise exception 'quiz attempt must belong to the signed-in user';
  end if;
  if not private.consume_api_rate_limit('quiz_attempts_insert') then
    raise exception 'too many quiz attempts; wait one minute before trying again';
  end if;

  select * into quiz_config
  from private.quiz_configs
  where quiz_key = new.quiz_key and is_active = true;
  if not found then raise exception 'quiz configuration is unavailable'; end if;

  if jsonb_typeof(new.answers) <> 'array'
     or jsonb_array_length(new.answers) <> quiz_config.total_questions then
    raise exception 'answer count does not match the published mock test';
  end if;
  if new.duration_seconds < 0 or new.duration_seconds > quiz_config.duration_seconds then
    raise exception 'attempt duration exceeds the configured test duration';
  end if;

  select count(*), min(question_index), max(question_index)
  into key_count, min_index, max_index
  from private.quiz_answer_keys
  where quiz_key = new.quiz_key;
  if key_count <> quiz_config.total_questions or min_index <> 0 or max_index <> quiz_config.total_questions - 1 then
    raise exception 'mock-test answer key is incomplete';
  end if;

  for question_row in
    select question_index, answer_index, options_count
    from private.quiz_answer_keys
    where quiz_key = new.quiz_key
    order by question_index
  loop
    submitted_answer := new.answers -> question_row.question_index;
    if submitted_answer is null or submitted_answer = 'null'::jsonb then
      continue;
    end if;
    if jsonb_typeof(submitted_answer) <> 'number'
       or (submitted_answer #>> '{}') !~ '^[0-9]+$' then
      raise exception 'answer contains an invalid option index';
    end if;
    chosen_answer := (submitted_answer #>> '{}')::integer;
    if chosen_answer < 0 or chosen_answer >= question_row.options_count then
      raise exception 'answer option is outside the allowed range';
    end if;
  end loop;

  with answer_rows as (
    select
      key.section_id,
      case
        when submitted.value = 'null'::jsonb then 'unanswered'
        when (submitted.value #>> '{}')::integer = key.answer_index then 'correct'
        else 'wrong'
      end as result
    from jsonb_array_elements(new.answers) with ordinality as submitted(value, ordinality)
    join private.quiz_answer_keys key
      on key.quiz_key = new.quiz_key
     and key.question_index = (submitted.ordinality - 1)::integer
  ),
  section_counts as (
    select
      section_id,
      count(*) filter (where result = 'correct')::integer as correct,
      count(*) filter (where result = 'wrong')::integer as wrong,
      count(*) filter (where result = 'unanswered')::integer as unanswered
    from answer_rows
    group by section_id
  )
  select
    coalesce(sum(correct),0)::integer,
    coalesce(sum(wrong),0)::integer,
    coalesce(sum(unanswered),0)::integer,
    coalesce(jsonb_object_agg(section_id, jsonb_build_object(
      'correct', correct,
      'wrong', wrong,
      'unanswered', unanswered,
      'score', greatest(0, round(correct * quiz_config.marks_per_correct - wrong * quiz_config.negative_mark_per_wrong, 2)),
      'maxScore', round((correct + wrong + unanswered) * quiz_config.marks_per_correct, 2)
    )), '{}'::jsonb)
  into correct_count, wrong_count, unanswered_count, section_results
  from section_counts;

  new.total_questions := quiz_config.total_questions;
  new.correct_answers := correct_count;
  new.wrong_answers := wrong_count;
  new.unanswered_questions := unanswered_count;
  new.marks_per_correct := quiz_config.marks_per_correct;
  new.negative_mark_per_wrong := quiz_config.negative_mark_per_wrong;
  new.max_score := round(quiz_config.total_questions * quiz_config.marks_per_correct, 2);
  new.score := greatest(0, round(correct_count * quiz_config.marks_per_correct - wrong_count * quiz_config.negative_mark_per_wrong, 2));
  new.section_breakdown := section_results;
  return new;
end;
$function$;
