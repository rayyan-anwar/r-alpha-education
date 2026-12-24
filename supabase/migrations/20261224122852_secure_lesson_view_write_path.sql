-- Keep view counters server-controlled so a learner cannot inflate their own analytics.
revoke insert,update on public.lesson_views from authenticated;
grant select on public.lesson_views to authenticated;

create or replace function private.record_lesson_view(p_lesson_id uuid)
returns void
language plpgsql
security definer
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
  insert into public.lesson_views as current_view(lesson_id,course_id,viewer_id)
  values(p_lesson_id,v_course_id,v_user_id)
  on conflict (lesson_id,viewer_id) do update
    set last_viewed_at=now(), view_count=current_view.view_count+1;
end;
$function$;
revoke all on function private.record_lesson_view(uuid) from public,anon;
grant execute on function private.record_lesson_view(uuid) to authenticated;

create or replace function public.record_lesson_view(p_lesson_id uuid)
returns void
language sql
security invoker
set search_path=''
as $function$
  select private.record_lesson_view(p_lesson_id);
$function$;
revoke all on function public.record_lesson_view(uuid) from public,anon;
grant execute on function public.record_lesson_view(uuid) to authenticated;

