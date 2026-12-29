-- Preserve the existing coaching access predicates while allowing Postgres
-- to evaluate the JWT once per statement instead of once per candidate row.

alter policy coaching_staff_self_read
on public.coaching_staff
using (
  status = 'active'
  and lower(email) = lower(((select auth.jwt()) ->> 'email'))
);

alter policy coaching_students_email_link_read
on public.coaching_students
using (
  lower(email) = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  and (
    student_user_id is null
    or student_user_id = (select auth.uid())
  )
);

alter policy coaching_students_email_link_update
on public.coaching_students
using (
  lower(email) = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  and (
    student_user_id is null
    or student_user_id = (select auth.uid())
  )
)
with check (
  lower(email) = lower(coalesce(((select auth.jwt()) ->> 'email'), ''))
  and student_user_id = (select auth.uid())
);
