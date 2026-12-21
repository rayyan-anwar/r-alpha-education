-- Tighten partner/revenue table privileges and prevent direct public ad-event writes.
alter table public.partner_question_submissions enable row level security;
alter table public.ad_campaigns enable row level security;
alter table public.ad_events enable row level security;
alter table public.ad_inquiries enable row level security;

-- Partner submissions are append-only for providers. Reviews must go through the
-- guarded SECURITY DEFINER review RPC, never direct table updates.
drop policy if exists partner_question_editor_update on public.partner_question_submissions;
drop policy if exists partner_question_read_own on public.partner_question_submissions;
drop policy if exists partner_question_submit_own on public.partner_question_submissions;
create policy partner_question_read_own
  on public.partner_question_submissions for select to authenticated
  using (submitted_by = (select auth.uid()) or private.has_role('admin') or private.has_role('editor'));
create policy partner_question_submit_own
  on public.partner_question_submissions for insert to authenticated
  with check (submitted_by = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null);
revoke all on table public.partner_question_submissions from anon, authenticated;
grant select, insert on table public.partner_question_submissions to authenticated;

-- Public clients may read live ads, but only administrators can mutate campaigns.
revoke all on table public.ad_campaigns from anon, authenticated;
grant select on table public.ad_campaigns to anon, authenticated;
grant insert, update, delete on table public.ad_campaigns to authenticated;

-- Ad events are written only through record_ad_event(), which validates that the
-- campaign is live and matches the placement. Direct REST inserts were too broad.
drop policy if exists ad_events_insert_public on public.ad_events;
revoke all on table public.ad_events from anon, authenticated;
grant select on table public.ad_events to authenticated;

-- A browser session can only count one impression and one click per campaign.
create unique index if not exists ad_events_once_per_session
  on public.ad_events(campaign_id, event_type, session_key);

create or replace function public.record_ad_event(
  p_campaign_id uuid,
  p_event_type text,
  p_placement text,
  p_session_key text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if p_event_type not in ('impression','click')
     or p_placement <> 'practice_top'
     or p_session_key !~ '^[A-Za-z0-9_-]{8,100}$' then
    raise exception 'invalid ad event';
  end if;

  if not exists (
    select 1 from public.ad_campaigns
    where id = p_campaign_id
      and status = 'approved'
      and starts_at <= now()
      and (ends_at is null or ends_at > now())
      and placement = p_placement
  ) then
    raise exception 'campaign is not active';
  end if;

  insert into public.ad_events(campaign_id,event_type,placement,session_key)
  values(p_campaign_id,p_event_type,p_placement,p_session_key)
  on conflict (campaign_id,event_type,session_key) do nothing;
end;
$function$;

revoke all on function public.record_ad_event(uuid,text,text,text) from public;
grant execute on function public.record_ad_event(uuid,text,text,text) to anon, authenticated;

-- Advertiser enquiries are public insert-only; only administrators may read them.
revoke all on table public.ad_inquiries from anon, authenticated;
grant insert on table public.ad_inquiries to anon, authenticated;
grant select on table public.ad_inquiries to authenticated;
