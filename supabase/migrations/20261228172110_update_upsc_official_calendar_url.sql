-- Keep the official source registry aligned with the current UPSC calendar route.
UPDATE public.exam_source_registry
SET listing_url = 'https://www.upsc.gov.in/examination-calendar/',
    allowed_host = 'upsc.gov.in',
    updated_at = now()
WHERE source_key = 'upsc'
  AND listing_url <> 'https://www.upsc.gov.in/examination-calendar/';
