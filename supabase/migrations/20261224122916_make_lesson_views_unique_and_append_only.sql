-- Lesson analytics need only a first-view record per enrolled learner and lesson.
-- Keep writes under RLS and make the record append-only.
drop function if exists public.record_lesson_view(uuid);
drop function if exists private.record_lesson_view(uuid);
revoke update on public.lesson_views from authenticated;
grant select,insert on public.lesson_views to authenticated;
drop policy if exists lesson_views_update_own on public.lesson_views;

create function public.record_lesson_view(p_lesson_id uuid)
returns void
language plpgsql
security invoker
set search_path=''
as $function$
declare
  v_course_id uuid;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  select c.id into v_course_id
  from public.course_lessons l
  join public.course_sections s on s.id=l.section_id
  join public.courses c on c.id=s.course_id
  join public.course_enrollments e on e.course_id=c.id and e.user_id=v_user_id
  where l.id=p_lesson_id and l.published=true and c.status='published'
    and e.status in ('active','completed');
  if v_course_id is null then raise exception 'Lesson access denied'; end if;
  insert into public.lesson_views(lesson_id,course_id,viewer_id)
  values(p_lesson_id,v_course_id,v_user_id)
  on conflict (lesson_id,viewer_id) do nothing;
end;
$function$;
revoke all on function public.record_lesson_view(uuid) from public,anon;
grant execute on function public.record_lesson_view(uuid) to authenticated;

