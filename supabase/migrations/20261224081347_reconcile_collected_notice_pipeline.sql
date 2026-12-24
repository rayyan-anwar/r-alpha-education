-- Reproducible source collector, official-notice alerts and notification preferences.
-- This migration restores database objects that were previously applied directly
-- to production but were missing from the repository migration history.

create schema if not exists extensions;
create schema if not exists private;
create extension if not exists http with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

create table if not exists public.collected_notices (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  authority_type text not null check (authority_type in ('official','discovery')),
  title text not null,
  summary text not null default '',
  category text not null,
  original_url text not null,
  canonical_url text not null unique,
  published_at timestamptz,
  content_hash text not null,
  status text not null default 'active' check (status in ('active','archived')),
  revision_count integer not null default 1 check (revision_count > 0),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint collected_notices_https_url check (canonical_url ~ '^https://')
);

create table if not exists public.collected_notice_revisions (
  id uuid primary key default gen_random_uuid(),
  notice_id uuid not null references public.collected_notices(id) on delete cascade,
  title text not null,
  summary text not null default '',
  content_hash text not null,
  observed_at timestamptz not null default now(),
  unique (notice_id, content_hash)
);

create table if not exists public.collector_runs (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  authority_type text not null check (authority_type in ('official','discovery')),
  status text not null check (status in ('success','failed','empty')),
  items_seen integer not null default 0,
  error_message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz not null default now()
);

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_enabled boolean not null default true,
  in_app_enabled boolean not null default true,
  deadline_reminders boolean not null default true,
  course_updates boolean not null default true,
  weekly_learning_summary boolean not null default false,
  exam_updates boolean not null default true,
  updated_at timestamptz not null default now()
);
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

create index if not exists collected_notices_active_published_idx
  on public.collected_notices(status, published_at desc nulls last);
create index if not exists collected_notices_category_idx
  on public.collected_notices(category, status);
create index if not exists notice_alerts_notice_id_idx
  on public.notice_alerts(notice_id);
create index if not exists notice_alerts_user_unread_idx
  on public.notice_alerts(user_id, created_at desc) where read_at is null;

alter table public.collected_notices enable row level security;
alter table public.collected_notice_revisions enable row level security;
alter table public.collector_runs enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.notice_alerts enable row level security;

grant select on public.collected_notices to anon, authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
grant select, update on public.notice_alerts to authenticated;
grant all on public.collected_notices, public.collected_notice_revisions,
  public.collector_runs, public.notification_preferences, public.notice_alerts to service_role;

drop policy if exists "Public can read collected education notices" on public.collected_notices;
create policy "Public can read collected education notices"
  on public.collected_notices for select to anon, authenticated using (true);

drop policy if exists notification_preferences_select_own on public.notification_preferences;
create policy notification_preferences_select_own
  on public.notification_preferences for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists notification_preferences_insert_own on public.notification_preferences;
create policy notification_preferences_insert_own
  on public.notification_preferences for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists notification_preferences_update_own on public.notification_preferences;
create policy notification_preferences_update_own
  on public.notification_preferences for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists notice_alerts_select_own on public.notice_alerts;
create policy notice_alerts_select_own
  on public.notice_alerts for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists notice_alerts_update_own on public.notice_alerts;
create policy notice_alerts_update_own
  on public.notice_alerts for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION private.ensure_notification_preferences()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
begin
  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$function$;

drop trigger if exists auth_user_notification_preferences on auth.users;
create trigger auth_user_notification_preferences
  after insert on auth.users
  for each row execute function private.ensure_notification_preferences();

CREATE OR REPLACE FUNCTION private.create_exam_notice_alerts()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
begin
  -- Discovery feeds are useful for browsing but must not create inbox noise.
  -- Only notices issued by an official authority generate personal alerts.
  if new.authority_type = 'official' then
    insert into public.notice_alerts (user_id, notice_id)
    select p.user_id, new.id
    from public.notification_preferences p
    where p.in_app_enabled = true
      and p.exam_updates = true
    on conflict (user_id, notice_id) do nothing;
  end if;
  return new;
end;
$function$;
drop trigger if exists collected_notice_alert_insert on public.collected_notices;
create trigger collected_notice_alert_insert
  after insert on public.collected_notices
  for each row execute function private.create_exam_notice_alerts();

CREATE OR REPLACE FUNCTION private.collect_exam_updates()
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public', 'extensions', 'private'
 SET statement_timeout TO '60s'
AS $function$
#variable_conflict use_column
declare
  f record;
  item_rec record;
  response_status integer;
  response_body text;
  feed_xml xml;
  item_title text;
  item_url text;
  item_summary text;
  item_published text;
  parsed_published timestamptz;
  item_category text;
  item_hash text;
  notice_id uuid;
  item_count integer;
  total_items integer := 0;
  success_count integer := 0;
  failure_count integer := 0;
  source_error text;
begin
  perform extensions.http_reset_curlopt();
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '4500');
  for f in
    select * from (values
      ('UPSC official RSS', 'official', 'https://www.upsc.gov.in/rss-feed/'),
      ('FreeJobAlert', 'discovery', 'https://www.freejobalert.com/feed/'),
      ('Google News discovery - SSC', 'discovery', 'https://news.google.com/rss/search?q=site%3Assc.gov.in+OR+site%3Assc.nic.in&hl=en-IN&gl=IN&ceid=IN%3Aen'),
      ('Google News discovery - NTA', 'discovery', 'https://news.google.com/rss/search?q=site%3Anta.ac.in+OR+site%3Aexamination.nta.gov.in&hl=en-IN&gl=IN&ceid=IN%3Aen'),
      ('Google News discovery - RRB', 'discovery', 'https://news.google.com/rss/search?q=site%3Arrbcdg.gov.in+OR+site%3Arrb.indianrailways.gov.in+OR+site%3Arrbapply.gov.in&hl=en-IN&gl=IN&ceid=IN%3Aen'),
      ('Google News discovery - Scholarships', 'discovery', 'https://news.google.com/rss/search?q=site%3Ascholarships.gov.in+OR+site%3Ascholarship.up.gov.in&hl=en-IN&gl=IN&ceid=IN%3Aen'),
      ('Google News discovery - Sarkari Result', 'discovery', 'https://news.google.com/rss/search?q=site%3Asarkariresult.com&hl=en-IN&gl=IN&ceid=IN%3Aen')
    ) as feeds(name, authority_type, url)
  loop
    item_count := 0;
    source_error := null;
    begin
      select r.status, r.content into response_status, response_body
      from extensions.http_get(f.url) as r;
      if response_status < 200 or response_status >= 300 or response_body is null then
        raise exception 'Feed returned HTTP status %', response_status;
      end if;
      if length(response_body) > 2000000 then
        raise exception 'Feed exceeded 2 MB safety limit';
      end if;
      feed_xml := xmlparse(document response_body);
      for item_rec in
        select * from xmltable(
          '//item' passing feed_xml
          columns title text path 'title', link text path 'link',
                  description text path 'description', pub_date text path 'pubDate'
        )
      loop
        item_title := btrim(coalesce(item_rec.title, ''));
        item_url := btrim(coalesce(item_rec.link, ''));
        item_summary := btrim(coalesce(item_rec.description, ''));
        item_published := btrim(coalesce(item_rec.pub_date, ''));
        item_summary := regexp_replace(item_summary, '&lt;', '<', 'gi');
        item_summary := regexp_replace(item_summary, '&gt;', '>', 'gi');
        item_summary := regexp_replace(item_summary, '&quot;', '"', 'gi');
        item_summary := regexp_replace(item_summary, '&#39;|&apos;', '''', 'gi');
        item_summary := regexp_replace(item_summary, '&amp;', '&', 'gi');
        item_summary := regexp_replace(item_summary, '<[^>]*>', ' ', 'g');
        item_summary := regexp_replace(item_summary, '&nbsp;|&#160;', ' ', 'gi');
        item_summary := left(btrim(regexp_replace(item_summary, '\s+', ' ', 'g')), 280);
        if item_title = '' or item_url !~ '^https://' then continue; end if;
        item_category := case
          when item_title ~* 'admit card|hall ticket|call letter|city intimation|exam city' then 'Admit card'
          when item_title ~* 'result|scorecard|merit list|selection list' then 'Result'
          when item_title ~* 'answer key|response sheet|objection' then 'Answer key'
          when item_title ~* 'syllabus|exam pattern|previous paper' then 'Study resource'
          when item_title ~* 'admission|counselling|entrance|cuet|neet|jee' then 'Admission'
          when item_title ~* 'scholarship|fellowship|stipend' then 'Scholarship'
          when item_title ~* 'calendar|schedule|exam date|time table|timetable' then 'Exam schedule'
          else 'Recruitment'
        end;
        parsed_published := null;
        if item_published <> '' then
          begin parsed_published := item_published::timestamptz;
          exception when others then parsed_published := null; end;
        end if;
        item_hash := md5(item_title || E'\n' || item_summary);
        insert into public.collected_notices (
          source_name, authority_type, title, summary, category, original_url,
          canonical_url, published_at, content_hash, status, first_seen_at,
          last_seen_at, created_at, updated_at
        ) values (
          f.name, f.authority_type, item_title, item_summary, item_category, item_url,
          item_url, parsed_published, item_hash, 'active', now(), now(), now(), now()
        )
        on conflict (canonical_url) do update set
          source_name = excluded.source_name,
          authority_type = excluded.authority_type,
          title = excluded.title,
          summary = excluded.summary,
          category = excluded.category,
          published_at = coalesce(excluded.published_at, public.collected_notices.published_at),
          revision_count = case
            when public.collected_notices.content_hash is distinct from excluded.content_hash
            then public.collected_notices.revision_count + 1
            else public.collected_notices.revision_count end,
          content_hash = excluded.content_hash,
          status = 'active',
          last_seen_at = now(),
          updated_at = now()
        returning id into notice_id;
        insert into public.collected_notice_revisions (notice_id, title, summary, content_hash)
        values (notice_id, item_title, item_summary, item_hash)
        on conflict (notice_id, content_hash) do nothing;
        item_count := item_count + 1;
      end loop;
      insert into public.collector_runs (source_name, authority_type, status, items_seen, started_at, finished_at)
      values (f.name, f.authority_type, case when item_count = 0 then 'empty' else 'success' end, item_count, now(), now());
      success_count := success_count + 1;
      total_items := total_items + item_count;
    exception when others then
      source_error := left(sqlerrm, 500);
      insert into public.collector_runs (source_name, authority_type, status, items_seen, error_message, started_at, finished_at)
      values (f.name, f.authority_type, 'failed', item_count, source_error, now(), now());
      failure_count := failure_count + 1;
    end;
  end loop;
  update public.collected_notices set status = 'archived', updated_at = now()
    where status = 'active' and last_seen_at < now() - interval '90 days';
  perform extensions.http_reset_curlopt();
  return jsonb_build_object('sources_succeeded', success_count, 'sources_failed', failure_count,
    'notices_seen', total_items, 'completed_at', now());
exception when others then
  perform extensions.http_reset_curlopt();
  raise;
end;
$function$;

CREATE OR REPLACE FUNCTION private.collect_ssc_official_notices()
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public', 'extensions', 'private'
 SET statement_timeout TO '60s'
AS $function$
#variable_conflict use_column
declare
  response_status integer;
  response_body text;
  payload jsonb;
  item jsonb;
  attachment jsonb;
  notice_title text;
  file_path text;
  notice_url text;
  published_text text;
  published_at_value timestamptz;
  notice_category text;
  notice_hash text;
  notice_id uuid;
  item_count integer := 0;
  source_error text;
begin
  perform extensions.http_reset_curlopt();
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '10000');

  select r.status, r.content into response_status, response_body
  from extensions.http_get(
    'https://ssc.gov.in/api/general-website/portal/notice-boards?page=1&limit=20&contentType=notice-boards&key=createdAt&order=DESC&isAttachment=true&language=english&attributes=id,headline,examId,contentType,redirectUrl,startDate,endDate,language,createdAt'
  ) as r;

  if response_status < 200 or response_status >= 300 or response_body is null then
    raise exception 'SSC API returned HTTP status %', response_status;
  end if;
  if length(response_body) > 2000000 then
    raise exception 'SSC API response exceeded 2 MB safety limit';
  end if;

  payload := response_body::jsonb;
  if coalesce(payload->>'statusCode','') <> '200' or jsonb_typeof(payload->'data') <> 'array' then
    raise exception 'SSC API returned an unexpected response format';
  end if;

  for item in select value from jsonb_array_elements(payload->'data')
  loop
    notice_title := btrim(coalesce(item->>'headline',''));
    published_text := coalesce(item->>'createdAt','');
    published_at_value := null;
    if published_text <> '' then
      begin published_at_value := published_text::timestamptz;
      exception when others then published_at_value := null; end;
    end if;

    if notice_title = '' or jsonb_typeof(item->'attachments') <> 'array' then
      continue;
    end if;

    for attachment in select value from jsonb_array_elements(item->'attachments')
    loop
      file_path := replace(coalesce(attachment->>'path',''), chr(92), '/');
      if file_path = '' then continue; end if;
      if left(file_path,1) = '/' then file_path := substr(file_path,2); end if;
      if file_path !~ '^uploads/masterData/NoticeBoards/[A-Za-z0-9_./% -]+$' then
        continue;
      end if;

      notice_url := 'https://ssc.gov.in/api/attachment/' || file_path;
      notice_category := case
        when notice_title ~* 'admit card|admission certificate|call letter|city intimation' then 'Admit card'
        when notice_title ~* 'result|merit list|selection list|allocation' then 'Result'
        when notice_title ~* 'answer key|response sheet|objection|challenge' then 'Answer key'
        when notice_title ~* 'exam calendar|schedule|examination date|timetable' then 'Exam schedule'
        when notice_title ~* 'application|recruitment|vacancy|notice of.*examination' then 'Recruitment'
        else 'Official notice'
      end;
      notice_hash := md5(notice_title || E'\n' || published_text || E'\n' || file_path);

      insert into public.collected_notices (
        source_name, authority_type, title, summary, category,
        original_url, canonical_url, published_at, content_hash,
        status, first_seen_at, last_seen_at, created_at, updated_at
      ) values (
        'SSC official notice API', 'official', notice_title,
        'Official Staff Selection Commission notice. Open the original document for full details.',
        notice_category, notice_url, notice_url, published_at_value, notice_hash,
        'active', now(), now(), now(), now()
      )
      on conflict (canonical_url) do update set
        title = excluded.title,
        summary = excluded.summary,
        category = excluded.category,
        published_at = coalesce(excluded.published_at, public.collected_notices.published_at),
        revision_count = case
          when public.collected_notices.content_hash is distinct from excluded.content_hash
          then public.collected_notices.revision_count + 1
          else public.collected_notices.revision_count
        end,
        content_hash = excluded.content_hash,
        status = 'active',
        last_seen_at = now(),
        updated_at = now()
      returning id into notice_id;

      insert into public.collected_notice_revisions (notice_id,title,summary,content_hash)
      values (notice_id,notice_title,'Official Staff Selection Commission notice. Open the original document for full details.',notice_hash)
      on conflict (notice_id,content_hash) do nothing;

      item_count := item_count + 1;
    end loop;
  end loop;

  insert into public.collector_runs(source_name,authority_type,status,items_seen,started_at,finished_at)
  values('SSC official notice API','official',case when item_count=0 then 'empty' else 'success' end,item_count,now(),now());

  perform extensions.http_reset_curlopt();
  return jsonb_build_object('source','SSC official notice API','items_seen',item_count,'status','success','completed_at',now());
exception when others then
  source_error := left(sqlerrm,500);
  insert into public.collector_runs(source_name,authority_type,status,items_seen,error_message,started_at,finished_at)
  values('SSC official notice API','official','failed',item_count,source_error,now(),now());
  perform extensions.http_reset_curlopt();
  return jsonb_build_object('source','SSC official notice API','status','failed','error',source_error,'completed_at',now());
end;
$function$;


revoke all on function private.ensure_notification_preferences() from public, anon, authenticated;
revoke all on function private.create_exam_notice_alerts() from public, anon, authenticated;
revoke all on function private.collect_exam_updates() from public, anon, authenticated;
revoke all on function private.collect_ssc_official_notices() from public, anon, authenticated;
grant execute on function private.collect_exam_updates() to postgres, service_role;
grant execute on function private.collect_ssc_official_notices() to postgres, service_role;

-- Keep the existing 15-minute schedule idempotently on fresh installations.
do $$
begin
  if to_regclass('cron.job') is not null then
    if not exists (select 1 from cron.job where jobname = 'r-alpha-education-notice-collector') then
      perform cron.schedule('r-alpha-education-notice-collector', '*/15 * * * *', 'select private.collect_exam_updates();');
    end if;
    if not exists (select 1 from cron.job where jobname = 'r-alpha-ssc-official-notice-collector') then
      perform cron.schedule('r-alpha-ssc-official-notice-collector', '*/15 * * * *', 'select private.collect_ssc_official_notices();');
    end if;
  end if;
end $$;

-- Discovery results remain in the archive but no longer inflate unread alerts.
update public.notice_alerts a
set read_at = coalesce(a.read_at, now())
from public.collected_notices n
where n.id = a.notice_id
  and n.authority_type = 'discovery'
  and a.read_at is null;

