create table if not exists public.user_data_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_type text not null check (request_type in ('export','deletion','correction')),
  details text,
  status text not null default 'pending' check (status in ('pending','in_progress','completed','rejected')),
  created_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  resolution_note text
);
create index if not exists user_data_requests_status_created_idx
  on public.user_data_requests(status, created_at);
create index if not exists user_data_requests_user_created_idx
  on public.user_data_requests(user_id, created_at desc);
alter table public.user_data_requests enable row level security;
create policy user_data_requests_select_own on public.user_data_requests
  for select to authenticated using (user_id = (select auth.uid()));
create policy user_data_requests_insert_own on public.user_data_requests
  for insert to authenticated with check (
    user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null
  );
create policy user_data_requests_admin_select on public.user_data_requests
  for select to authenticated using (private.has_role('admin'));
create policy user_data_requests_admin_update on public.user_data_requests
  for update to authenticated using (private.has_role('admin'))
  with check (private.has_role('admin'));
grant select, insert on public.user_data_requests to authenticated;
grant update on public.user_data_requests to authenticated;
