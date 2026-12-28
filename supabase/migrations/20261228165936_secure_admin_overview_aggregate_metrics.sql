-- Expose only aggregate operational metrics to administrators.
-- No student identities, responses, answers or private learning rows are returned.
CREATE OR REPLACE FUNCTION private.admin_overview_metrics()
RETURNS TABLE (
  registered_accounts bigint,
  role_assignments bigint,
  lesson_views bigint,
  quiz_attempts bigint,
  course_enrollments bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF (SELECT auth.uid()) IS NULL OR NOT private.has_role('admin') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    (SELECT count(*) FROM auth.users),
    (SELECT count(*) FROM public.user_roles),
    (SELECT count(*) FROM public.lesson_views),
    (SELECT count(*) FROM public.quiz_attempts),
    (SELECT count(*) FROM public.course_enrollments);
END;
$function$;

REVOKE ALL ON FUNCTION private.admin_overview_metrics() FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.admin_overview_metrics() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_overview_metrics()
RETURNS TABLE (
  registered_accounts bigint,
  role_assignments bigint,
  lesson_views bigint,
  quiz_attempts bigint,
  course_enrollments bigint
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
  SELECT * FROM private.admin_overview_metrics();
$function$;

REVOKE ALL ON FUNCTION public.admin_overview_metrics() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_overview_metrics() TO authenticated;
