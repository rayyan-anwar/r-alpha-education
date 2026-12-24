alter table public.notification_preferences
  add column if not exists exam_updates boolean not null default true;

create table if not exists public.notice_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  notice_id uuid not null references public.collected_notices(id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (user_id, notice_id)
);

create index if not exists notice_alerts_user_unread_idx
  on public.notice_alerts (user_id, created_at desc)
  where read_at is null;

alter table public.notice_alerts enable row level security;
revoke all on public.notice_alerts from anon, authenticated;
grant select, update on public.notice_alerts to authenticated;

drop policy if exists notice_alerts_select_own on public.notice_alerts;
create policy notice_alerts_select_own on public.notice_alerts
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists notice_alerts_update_own on public.notice_alerts;
create policy notice_alerts_update_own on public.notice_alerts
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create or replace function private.create_exam_notice_alerts()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
begin
  insert into public.notice_alerts (user_id, notice_id)
  select p.user_id, new.id
  from public.notification_preferences p
  where p.in_app_enabled = true
    and p.exam_updates = true
  on conflict (user_id, notice_id) do nothing;
  return new;
end;
$$;

revoke all on function private.create_exam_notice_alerts() from public, anon, authenticated;

drop trigger if exists collected_notice_alert_insert on public.collected_notices;
create trigger collected_notice_alert_insert
  after insert on public.collected_notices
  for each row execute function private.create_exam_notice_alerts();

