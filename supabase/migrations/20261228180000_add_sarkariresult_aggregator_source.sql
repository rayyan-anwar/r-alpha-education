-- SarkariResult is a third-party discovery aggregator, not a government authority.
-- Keep it explicitly labelled and retain official destination URLs for editorial verification.
insert into public.exam_source_registry (
  source_key,
  authority_name,
  authority_type,
  listing_url,
  allowed_host,
  enabled,
  fetch_interval_minutes
)
values (
  'sarkariresult',
  'SarkariResult (third-party discovery aggregator)',
  'aggregator',
  'https://www.sarkariresult.com/',
  'sarkariresult.com',
  true,
  360
)
on conflict (source_key) do update
set authority_name = excluded.authority_name,
    authority_type = excluded.authority_type,
    listing_url = excluded.listing_url,
    allowed_host = excluded.allowed_host,
    enabled = true,
    fetch_interval_minutes = excluded.fetch_interval_minutes,
    updated_at = now();
