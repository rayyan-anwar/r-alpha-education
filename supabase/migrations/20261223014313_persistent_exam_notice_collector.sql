create extension if not exists http with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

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

create index if not exists collected_notices_active_published_idx
  on public.collected_notices (status, published_at desc nulls last);
create index if not exists collected_notices_category_idx
  on public.collected_notices (category, status);

create table if not exists public.collected_notice_revisions (
  id uuid primary key default gen_random_uuid(),
  notice_id uuid not null references public.collected_notices(id) on delete cascade,
  title text not null,
  summary text not null default '',
  content_hash text not null,
  observed_at timestamptz not null default now(),
  unique (notice_id, content_hash)
);
alter table public.collected_notice_revisions enable row level security;
revoke all on public.collected_notice_revisions from anon, authenticated;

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
alter table public.collector_runs enable row level security;
revoke all on public.collector_runs from anon, authenticated;

alter table public.collected_notices enable row level security;
drop policy if exists "Public can read collected education notices" on public.collected_notices;
create policy "Public can read collected education notices"
  on public.collected_notices for select to anon, authenticated
  using (true);
revoke all on public.collected_notices from anon, authenticated;
grant select on public.collected_notices to anon, authenticated;

create or replace function private.collect_exam_updates()
returns jsonb
language plpgsql
set search_path = pg_catalog, public, extensions, private
set statement_timeout = '60s'
as $$
declare
  f record;
  response_status integer;
  response_body text;
  feed_xml xml;
  entry xml;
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
      select r.status, r.content
        into response_status, response_body
        from extensions.http_get(f.url) as r;

      if response_status < 200 or response_status >= 300 or response_body is null then
        raise exception 'Feed returned HTTP status %', response_status;
      end if;
      if length(response_body) > 2000000 then
        raise exception 'Feed exceeded 2 MB safety limit';
      end if;

      feed_xml := xmlparse(document response_body);
      for entry in select unnest(xpath('//item', feed_xml)) loop
        item_title := btrim((xpath('string(title)', entry))[1]::text);
        item_url := btrim((xpath('string(link)', entry))[1]::text);
        item_summary := btrim((xpath('string(description)', entry))[1]::text);
        item_published := btrim((xpath('string(pubDate)', entry))[1]::text);

        item_summary := regexp_replace(item_summary, '&lt;', '<', 'gi');
        item_summary := regexp_replace(item_summary, '&gt;', '>', 'gi');
        item_summary := regexp_replace(item_summary, '&quot;', '"', 'gi');
        item_summary := regexp_replace(item_summary, '&#39;|&apos;', '''', 'gi');
        item_summary := regexp_replace(item_summary, '&amp;', '&', 'gi');
        item_summary := regexp_replace(item_summary, '<[^>]*>', ' ', 'g');
        item_summary := regexp_replace(item_summary, '&nbsp;|&#160;', ' ', 'gi');
        item_summary := left(btrim(regexp_replace(item_summary, '\s+', ' ', 'g')), 280);

        if item_title is null or item_title = '' or item_url !~ '^https://' then
          continue;
        end if;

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
          begin
            parsed_published := item_published::timestamptz;
          exception when others then
            parsed_published := null;
          end;
        end if;

        item_hash := md5(item_title || E'\n' || item_summary);
        insert into public.collected_notices (
          source_name, authority_type, title, summary, category,
          original_url, canonical_url, published_at, content_hash,
          status, first_seen_at, last_seen_at, created_at, updated_at
        ) values (
          f.name, f.authority_type, item_title, item_summary, item_category,
          item_url, item_url, parsed_published, item_hash,
          'active', now(), now(), now(), now()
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
            else public.collected_notices.revision_count
          end,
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

  update public.collected_notices
    set status = 'archived', updated_at = now()
    where status = 'active' and last_seen_at < now() - interval '90 days';

  perform extensions.http_reset_curlopt();
  return jsonb_build_object(
    'sources_succeeded', success_count,
    'sources_failed', failure_count,
    'notices_seen', total_items,
    'completed_at', now()
  );
exception when others then
  perform extensions.http_reset_curlopt();
  raise;
end;
$$;

revoke all on function private.collect_exam_updates() from public, anon, authenticated;

select cron.unschedule(jobid)
from cron.job
where jobname = 'r-alpha-education-notice-collector';

select cron.schedule(
  'r-alpha-education-notice-collector',
  '*/15 * * * *',
  'select private.collect_exam_updates();'
);

