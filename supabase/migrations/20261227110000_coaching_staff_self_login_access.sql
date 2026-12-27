create policy "coaching_staff_self_read"
on public.coaching_staff
for select
to authenticated
using (
  status = 'active'
  and lower(email) = lower((select auth.jwt() ->> 'email'))
);