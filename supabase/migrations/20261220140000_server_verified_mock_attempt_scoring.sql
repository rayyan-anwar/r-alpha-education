-- Keep quiz answer keys server-only and recompute all marks on every insert.
create table if not exists private.quiz_configs (
  quiz_key text primary key,
  title text not null,
  duration_seconds integer not null check (duration_seconds between 1 and 3600),
  total_questions integer not null check (total_questions > 0),
  marks_per_correct numeric(8,2) not null check (marks_per_correct > 0),
  negative_mark_per_wrong numeric(8,2) not null default 0 check (negative_mark_per_wrong >= 0),
  is_active boolean not null default true
);

create table if not exists private.quiz_answer_keys (
  quiz_key text not null references private.quiz_configs(quiz_key) on delete cascade,
  question_index integer not null check (question_index >= 0),
  answer_index integer not null check (answer_index >= 0),
  options_count integer not null check (options_count > 1),
  section_id text not null,
  primary key (quiz_key, question_index),
  constraint quiz_answer_key_index_range check (answer_index < options_count)
);

revoke all on private.quiz_configs, private.quiz_answer_keys from public, anon, authenticated;
insert into private.quiz_configs(quiz_key,title,duration_seconds,total_questions,marks_per_correct,negative_mark_per_wrong,is_active)
values ('mixed-aptitude-starter-v1','Mixed aptitude starter',900,24,1,0,true)
on conflict (quiz_key) do update set
  title=excluded.title,
  duration_seconds=excluded.duration_seconds,
  total_questions=excluded.total_questions,
  marks_per_correct=excluded.marks_per_correct,
  negative_mark_per_wrong=excluded.negative_mark_per_wrong,
  is_active=excluded.is_active;

insert into private.quiz_answer_keys(quiz_key,question_index,answer_index,options_count,section_id) values
('mixed-aptitude-starter-v1',0,2,4,'quantitative'),
('mixed-aptitude-starter-v1',1,3,4,'reasoning'),
('mixed-aptitude-starter-v1',2,1,4,'english'),
('mixed-aptitude-starter-v1',3,2,4,'general-awareness'),
('mixed-aptitude-starter-v1',4,2,4,'quantitative'),
('mixed-aptitude-starter-v1',5,2,4,'reasoning'),
('mixed-aptitude-starter-v1',6,0,4,'english'),
('mixed-aptitude-starter-v1',7,1,4,'general-awareness'),
('mixed-aptitude-starter-v1',8,1,4,'quantitative'),
('mixed-aptitude-starter-v1',9,2,4,'quantitative'),
('mixed-aptitude-starter-v1',10,2,4,'quantitative'),
('mixed-aptitude-starter-v1',11,2,4,'quantitative'),
('mixed-aptitude-starter-v1',12,3,4,'reasoning'),
('mixed-aptitude-starter-v1',13,2,4,'reasoning'),
('mixed-aptitude-starter-v1',14,2,4,'reasoning'),
('mixed-aptitude-starter-v1',15,0,4,'reasoning'),
('mixed-aptitude-starter-v1',16,1,4,'english'),
('mixed-aptitude-starter-v1',17,2,4,'english'),
('mixed-aptitude-starter-v1',18,1,4,'english'),
('mixed-aptitude-starter-v1',19,2,4,'english'),
('mixed-aptitude-starter-v1',20,1,4,'general-awareness'),
('mixed-aptitude-starter-v1',21,2,4,'general-awareness'),
('mixed-aptitude-starter-v1',22,2,4,'general-awareness'),
('mixed-aptitude-starter-v1',23,1,4,'general-awareness')
on conflict (quiz_key,question_index) do update set
  answer_index=excluded.answer_index,
  options_count=excluded.options_count,
  section_id=excluded.section_id;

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
begin
  if auth.uid() is null or new.user_id <> auth.uid() then
    raise exception 'quiz attempt must belong to the signed-in user';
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

revoke all on function private.compute_quiz_attempt_score() from public, anon, authenticated;
drop trigger if exists quiz_attempts_recalculate_score on public.quiz_attempts;
create trigger quiz_attempts_recalculate_score
before insert on public.quiz_attempts
for each row execute function private.compute_quiz_attempt_score();
