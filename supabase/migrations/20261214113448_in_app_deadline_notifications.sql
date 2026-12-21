create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('opportunity_deadline')),
  title text not null check (char_length(title) between 1 and 180),
  body text not null check (char_length(body) between 1 and 1000),
  href text not null default '/passport' check (href ~ '^/'),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  days_before integer not null check (days_before in (1, 3, 7)),
  read_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id, days_before)
);

create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);
create index if not exists opportunity_applications_reminder_idx
  on public.opportunity_applications (user_id, opportunity_id);

alter table public.notifications enable row level security;
create policy notifications_select_own on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_update_own on public.notifications
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
grant select, update on public.notifications to authenticated;

create or replace function private.enqueue_opportunity_deadline_notifications()
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  inserted_count integer := 0;
begin
  insert into public.notifications
    (user_id, kind, title, body, href, opportunity_id, days_before)
  select
    application.user_id,
    'opportunity_deadline',
    case when deadline_window.days_left = 1 then 'Application deadline tomorrow'
         else 'Application deadline in ' || deadline_window.days_left || ' days' end,
    opportunity.title || ' closes on ' || to_char(opportunity.deadline, 'DD Mon YYYY') || '. Review the official notice before applying.',
    '/passport',
    opportunity.id,
    deadline_window.days_left
  from public.opportunity_applications application
  join public.opportunities opportunity
    on opportunity.id = application.opportunity_id
  left join public.notification_preferences preference
    on preference.user_id = application.user_id
  cross join lateral (
    select (opportunity.deadline - (now() at time zone 'Asia/Kolkata')::date)::integer as days_left
  ) deadline_window
  where opportunity.status in ('published', 'tentative')
    and opportunity.deadline is not null
    and deadline_window.days_left in (1, 3, 7)
    and application.stage not in ('selected', 'not_selected')
    and coalesce(preference.in_app_enabled, true)
    and coalesce(preference.deadline_reminders, true)
  on conflict (user_id, opportunity_id, days_before) do nothing;

  get diagnostics inserted_count = row_count;
  return inserted_count;
end;
$function$;

revoke all on function private.enqueue_opportunity_deadline_notifications() from public, anon, authenticated;

select cron.unschedule(jobid)
from cron.job
where jobname = 'r-alpha-education-deadline-notifications';

select cron.schedule(
  'r-alpha-education-deadline-notifications',
  '30 0 * * *',
  $job$select private.enqueue_opportunity_deadline_notifications();$job$
);