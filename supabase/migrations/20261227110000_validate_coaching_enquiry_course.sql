drop policy if exists coaching_enquiries_student_insert on public.coaching_enquiries;
create policy coaching_enquiries_student_insert on public.coaching_enquiries
for insert to authenticated
with check (
  student_id = (select auth.uid())
  and exists (
    select 1 from public.coaching_centres c
    where c.id = coaching_enquiries.centre_id
      and c.verification_status = 'verified'
      and c.publication_status = 'published'
  )
  and (
    coaching_enquiries.course_id is null
    or exists (
      select 1 from public.coaching_courses cc
      where cc.id = coaching_enquiries.course_id
        and cc.centre_id = coaching_enquiries.centre_id
        and cc.status = 'published'
    )
  )
);