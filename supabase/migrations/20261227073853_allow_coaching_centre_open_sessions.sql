drop policy if exists coaching_live_sessions_student_read on public.coaching_live_sessions;
create policy coaching_live_sessions_student_read on public.coaching_live_sessions for select to authenticated using (
  exists (
    select 1 from public.coaching_students s
    where s.centre_id = public.coaching_live_sessions.centre_id
      and s.student_user_id = (select auth.uid())
      and (public.coaching_live_sessions.batch_id is null or s.batch_id = public.coaching_live_sessions.batch_id)
  )
);