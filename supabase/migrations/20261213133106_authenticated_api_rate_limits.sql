create table if not exists private.api_rate_limits (
  user_id uuid not null,
  bucket text not null,
  window_started_at timestamptz not null,
  request_count integer not null default 0,
  primary key (user_id, bucket),
  constraint api_rate_limits_count_check check (request_count >= 0)
);
alter table private.api_rate_limits enable row level security;
revoke all on private.api_rate_limits from anon, authenticated;
create or replace function public.consume_api_rate_limit(p_bucket text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_limit integer;
  v_window interval := interval '60 seconds';
  v_count integer;
begin
  if v_user_id is null then return false; end if;
  v_limit := case p_bucket when 'quiz_attempts' then 10 when 'passport' then 30 when 'study_progress' then 60 else null end;
  if v_limit is null then return false; end if;
  insert into private.api_rate_limits (user_id, bucket, window_started_at, request_count)
  values (v_user_id, p_bucket, now(), 1)
  on conflict (user_id, bucket) do update set
    request_count = case when private.api_rate_limits.window_started_at <= now() - v_window then 1 else private.api_rate_limits.request_count + 1 end,
    window_started_at = case when private.api_rate_limits.window_started_at <= now() - v_window then now() else private.api_rate_limits.window_started_at end
  returning request_count into v_count;
  return v_count <= v_limit;
end;
$$;
revoke all on function public.consume_api_rate_limit(text) from public, anon;
grant execute on function public.consume_api_rate_limit(text) to authenticated;
