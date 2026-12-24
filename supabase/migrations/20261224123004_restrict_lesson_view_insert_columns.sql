revoke insert on public.lesson_views from authenticated;
grant insert (lesson_id,course_id,viewer_id) on public.lesson_views to authenticated;

