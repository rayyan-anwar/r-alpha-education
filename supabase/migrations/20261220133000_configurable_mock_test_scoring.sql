-- Add reusable mock-test scoring metadata for section breakdowns and exam-specific negative marking.
alter table public.quiz_attempts
  add column if not exists max_score numeric(8,2),
  add column if not exists correct_answers integer not null default 0,
  add column if not exists wrong_answers integer not null default 0,
  add column if not exists unanswered_questions integer not null default 0,
  add column if not exists marks_per_correct numeric(8,2) not null default 1,
  add column if not exists negative_mark_per_wrong numeric(8,2) not null default 0,
  add column if not exists section_breakdown jsonb not null default '{}'::jsonb;

update public.quiz_attempts
set max_score = total_questions,
    correct_answers = score::integer,
    wrong_answers = 0,
    unanswered_questions = greatest(total_questions - score::integer, 0),
    marks_per_correct = 1,
    negative_mark_per_wrong = 0,
    section_breakdown = '{}'::jsonb
where max_score is null;

alter table public.quiz_attempts
  alter column score type numeric(8,2) using score::numeric,
  alter column max_score set not null,
  alter column max_score set default 1;

alter table public.quiz_attempts drop constraint if exists quiz_attempts_check;
alter table public.quiz_attempts
  add constraint quiz_attempts_check check (total_questions > 0 and score <= max_score),
  add constraint quiz_attempts_max_score_check check (max_score > 0),
  add constraint quiz_attempts_result_counts_check
    check (correct_answers >= 0 and wrong_answers >= 0 and unanswered_questions >= 0
      and correct_answers + wrong_answers + unanswered_questions = total_questions),
  add constraint quiz_attempts_marks_per_correct_check check (marks_per_correct > 0),
  add constraint quiz_attempts_negative_mark_check check (negative_mark_per_wrong >= 0);
