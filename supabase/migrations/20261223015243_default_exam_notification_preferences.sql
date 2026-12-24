insert into public.notification_preferences (user_id)
select id from auth.users
on conflict (user_id) do nothing;

create or replace function private.ensure_notification_preferences()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function private.ensure_notification_preferences() from public, anon, authenticated;
drop trigger if exists auth_user_notification_preferences on auth.users;
create trigger auth_user_notification_preferences
  after insert on auth.users
  for each row execute function private.ensure_notification_preferences();

