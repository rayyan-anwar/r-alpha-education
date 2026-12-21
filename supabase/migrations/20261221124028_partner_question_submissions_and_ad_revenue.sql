create table if not exists public.partner_question_submissions (
 id uuid primary key default gen_random_uuid(), submitted_by uuid not null references auth.users(id) on delete cascade,
 provider_name text not null check (char_length(provider_name) between 2 and 120), provider_website text not null check (provider_website ~ '^https://'),
 contact_email text not null check (char_length(contact_email) <= 254), title text not null check (char_length(title) between 3 and 180),
 catalog_node_id uuid not null references public.education_catalog_nodes(id), source_url text not null check (source_url ~ '^https://'),
 licence_type text not null check (licence_type in ('owned','written_permission','public_domain','official_reuse_policy')),
 licence_confirmed boolean not null default false check (licence_confirmed),
 questions jsonb not null check (jsonb_typeof(questions)='array' and jsonb_array_length(questions) between 1 and 200),
 status text not null default 'pending' check (status in ('pending','in_review','approved','rejected')), reviewer_note text,
 reviewed_by uuid references auth.users(id), reviewed_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists partner_question_submissions_owner_idx on public.partner_question_submissions(submitted_by,created_at desc);
create index if not exists partner_question_submissions_review_idx on public.partner_question_submissions(status,created_at);
alter table public.partner_question_submissions enable row level security;
create policy partner_question_submit_own on public.partner_question_submissions for insert to authenticated with check (submitted_by=auth.uid() and status='pending' and reviewed_by is null and reviewed_at is null);
create policy partner_question_read_own on public.partner_question_submissions for select to authenticated using (submitted_by=auth.uid() or private.has_role('admin') or private.has_role('editor'));
create policy partner_question_editor_update on public.partner_question_submissions for update to authenticated using (private.has_role('admin') or private.has_role('editor')) with check (private.has_role('admin') or private.has_role('editor'));
grant select,insert,update on public.partner_question_submissions to authenticated;

create table if not exists public.ad_campaigns (
 id uuid primary key default gen_random_uuid(), sponsor_name text not null check (char_length(sponsor_name) between 2 and 120),
 headline text not null check (char_length(headline) between 3 and 120), body text not null default '' check (char_length(body) <= 360),
 image_url text check (image_url is null or image_url ~ '^https://'), click_url text not null check (click_url ~ '^https://'),
 placement text not null check (placement in ('practice_top','course_inline','results_bottom')),
 status text not null default 'pending' check (status in ('pending','approved','paused','rejected','expired')),
 starts_at timestamptz not null default now(), ends_at timestamptz, created_by uuid references auth.users(id),
 approved_by uuid references auth.users(id), approved_at timestamptz, created_at timestamptz not null default now(),
 check (ends_at is null or ends_at > starts_at)
);
create index if not exists ad_campaigns_live_idx on public.ad_campaigns(placement,status,starts_at,ends_at);
alter table public.ad_campaigns enable row level security;
create policy ad_campaigns_public_live on public.ad_campaigns for select to anon,authenticated using (status='approved' and starts_at<=now() and (ends_at is null or ends_at>now()));
create policy ad_campaigns_admin_all on public.ad_campaigns for all to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
grant select on public.ad_campaigns to anon,authenticated;
grant insert,update,delete on public.ad_campaigns to authenticated;

create table if not exists public.ad_events (
 id bigint generated always as identity primary key, campaign_id uuid not null references public.ad_campaigns(id) on delete cascade,
 event_type text not null check (event_type in ('impression','click')), placement text not null check (placement in ('practice_top','course_inline','results_bottom')),
 session_key text not null check (char_length(session_key) between 8 and 100), created_at timestamptz not null default now()
);
create index if not exists ad_events_campaign_date_idx on public.ad_events(campaign_id,created_at desc);
alter table public.ad_events enable row level security;
create policy ad_events_admin_read on public.ad_events for select to authenticated using (private.has_role('admin'));
grant select on public.ad_events to authenticated;

create table if not exists public.ad_inquiries (
 id uuid primary key default gen_random_uuid(), organization text not null check (char_length(organization) between 2 and 140),
 contact_name text not null check (char_length(contact_name) between 2 and 120), email text not null check (char_length(email) <= 254),
 website text check (website is null or website ~ '^https://'), placement text not null check (placement in ('practice_top','course_inline','results_bottom')),
 budget_range text not null check (budget_range in ('under_5000','5000_25000','25000_100000','above_100000','discuss')),
 message text not null default '' check (char_length(message)<=1000), status text not null default 'new' check (status in ('new','contacted','closed')),
 created_at timestamptz not null default now()
);
alter table public.ad_inquiries enable row level security;
create policy ad_inquiry_public_submit on public.ad_inquiries for insert to anon,authenticated with check (status='new');
create policy ad_inquiry_admin_read on public.ad_inquiries for select to authenticated using (private.has_role('admin'));
grant insert on public.ad_inquiries to anon,authenticated;
grant select on public.ad_inquiries to authenticated;

create or replace function public.record_ad_event(p_campaign_id uuid,p_event_type text,p_placement text,p_session_key text)
returns void language plpgsql security definer set search_path=''
as $function$
begin
 if p_event_type not in ('impression','click') or p_placement not in ('practice_top','course_inline','results_bottom') or length(p_session_key) not between 8 and 100 then raise exception 'invalid ad event'; end if;
 if not exists(select 1 from public.ad_campaigns where id=p_campaign_id and status='approved' and starts_at<=now() and (ends_at is null or ends_at>now()) and placement=p_placement) then raise exception 'campaign is not active'; end if;
 insert into public.ad_events(campaign_id,event_type,placement,session_key) values(p_campaign_id,p_event_type,p_placement,p_session_key);
end;
$function$;
revoke all on function public.record_ad_event(uuid,text,text,text) from public;
grant execute on function public.record_ad_event(uuid,text,text,text) to anon,authenticated;
