revoke all on function public.link_coaching_student(uuid) from public, anon;
grant execute on function public.link_coaching_student(uuid) to authenticated, service_role;
revoke all on function public.protect_coaching_centre_review_fields() from public, anon, authenticated;
revoke all on function public.protect_coaching_course_status() from public, anon, authenticated;
