-- Ensure every table consumed by the live learning dashboard is part of
-- Supabase Realtime on fresh installs as well as existing projects.
do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array[
      'courses',
      'course_enrollments',
      'course_assignments',
      'assignment_submissions',
      'profiles',
      'quiz_attempts',
      'lesson_progress'
    ]
    loop
      if to_regclass('public.' || quote_ident(table_name)) is not null
        and not exists (
          select 1
          from pg_publication_tables
          where pubname = 'supabase_realtime'
            and schemaname = 'public'
            and tablename = table_name
        )
      then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end $$;

