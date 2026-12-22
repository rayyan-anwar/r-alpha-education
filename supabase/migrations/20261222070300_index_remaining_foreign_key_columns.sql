-- Support joins and deletes on remaining foreign-key columns flagged by Supabase.
create index if not exists partner_api_keys_created_by_idx
  on private.partner_api_keys (created_by);

create index if not exists assignment_submissions_graded_by_idx
  on public.assignment_submissions (graded_by);

create index if not exists course_doubt_replies_author_id_idx
  on public.course_doubt_replies (author_id);

create index if not exists course_doubts_lesson_id_idx
  on public.course_doubts (lesson_id);
