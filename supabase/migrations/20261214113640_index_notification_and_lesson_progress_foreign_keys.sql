create index if not exists lesson_progress_lesson_id_idx
  on public.lesson_progress (lesson_id);
create index if not exists notifications_opportunity_id_idx
  on public.notifications (opportunity_id);