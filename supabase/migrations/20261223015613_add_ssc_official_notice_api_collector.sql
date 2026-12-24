create or replace function private.collect_ssc_official_notices()
returns jsonb
language plpgsql
set search_path = pg_catalog, public, extensions, private
set statement_timeout = '60s'
as $$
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
$$;

revoke all on function private.collect_ssc_official_notices() from public, anon, authenticated;

select cron.unschedule(jobid)
from cron.job
where jobname = 'r-alpha-ssc-official-notice-collector';

select cron.schedule(
  'r-alpha-ssc-official-notice-collector',
  '*/15 * * * *',
  'select private.collect_ssc_official_notices();'
);

