-- Already applied to linked production Supabase project; retained for reproducible environments.
create table if not exists public.exam_source_registry (
  id uuid primary key default gen_random_uuid(),
  source_key text not null unique,
  authority_name text not null,
  authority_type text not null default 'official',
  listing_url text not null,
  allowed_host text not null,
  enabled boolean not null default true,
  fetch_interval_minutes integer not null default 360 check (fetch_interval_minutes between 30 and 10080),
  last_checked_at timestamptz,
  last_success_at timestamptz,
  last_http_status integer,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.exam_notice_candidates (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.exam_source_registry(id) on delete restrict,
  canonical_url text not null,
  title text not null,
  published_at timestamptz,
  notice_type text not null default 'other',
  exam_name text,
  extracted_dates jsonb not null default '[]'::jsonb,
  source_excerpt text not null default '',
  content_hash text not null,
  confidence numeric(4,3) not null default 0 check (confidence between 0 and 1),
  verification_status text not null default 'pending_review'
    check (verification_status in ('pending_review','verified_official','rejected','superseded')),
  publication_status text not null default 'not_published'
    check (publication_status in ('not_published','published','withdrawn')),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  reviewed_by uuid,
  reviewed_at timestamptz,
  review_note text,
  unique (source_id, canonical_url)
);
create index if not exists exam_notice_candidates_status_idx on public.exam_notice_candidates (verification_status, last_seen_at desc);
create index if not exists exam_notice_candidates_hash_idx on public.exam_notice_candidates (content_hash);
create index if not exists exam_source_registry_enabled_idx on public.exam_source_registry (enabled, last_checked_at);
alter table public.exam_source_registry enable row level security;
alter table public.exam_notice_candidates enable row level security;
revoke all on public.exam_source_registry from anon, authenticated;
revoke all on public.exam_notice_candidates from anon, authenticated;
grant all on public.exam_source_registry to service_role;
grant all on public.exam_notice_candidates to service_role;
insert into public.exam_source_registry (source_key, authority_name, authority_type, listing_url, allowed_host) values
('upsc','Union Public Service Commission','official','https://upsc.gov.in/examinations/exam-calendar','upsc.gov.in'),
('ssc','Staff Selection Commission','official','https://ssc.gov.in/for-candidates/examination-calendar','ssc.gov.in'),
('nta','National Testing Agency','official','https://nta.ac.in/Downloads','nta.ac.in'),
('ibps','Institute of Banking Personnel Selection','official','https://www.ibps.in/','ibps.in'),
('sbi-careers','State Bank of India Careers','official','https://sbi.bank.in/web/careers','sbi.bank.in'),
('rbi-opportunities','Reserve Bank of India Opportunities','official','https://opportunities.rbi.org.in/','rbi.org.in'),
('rrb','Railway Recruitment Boards','official','https://www.rrbapply.gov.in/','rrbapply.gov.in'),
('ctet','Central Teacher Eligibility Test','official','https://ctet.nic.in/','ctet.nic.in'),
('uppsc','Uttar Pradesh Public Service Commission','official','https://uppsc.up.nic.in/','uppsc.up.nic.in'),
('upsssc','Uttar Pradesh Subordinate Services Selection Commission','official','https://upsssc.gov.in/','upsssc.gov.in')
on conflict (source_key) do update set authority_name=excluded.authority_name, listing_url=excluded.listing_url, allowed_host=excluded.allowed_host, updated_at=now();
