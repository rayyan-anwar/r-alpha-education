create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_key text not null,
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0 and score <= total_questions),
  duration_seconds integer not null check (duration_seconds between 0 and 3600),
  answers jsonb not null,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists quiz_attempts_user_completed_idx
  on public.quiz_attempts (user_id, completed_at desc);
alter table public.quiz_attempts enable row level security;
grant select, insert on public.quiz_attempts to authenticated;
create policy quiz_attempts_select_own on public.quiz_attempts
  for select to authenticated using (user_id = (select auth.uid()));
create policy quiz_attempts_insert_own on public.quiz_attempts
  for insert to authenticated with check (user_id = (select auth.uid()));
