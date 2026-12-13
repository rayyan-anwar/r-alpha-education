alter table public.opportunities
  add column if not exists minimum_qualification text,
  add column if not exists age_minimum integer,
  add column if not exists age_maximum integer,
  add column if not exists eligible_categories text[] not null default '{}';
alter table public.scholarships
  add column if not exists minimum_qualification text,
  add column if not exists age_minimum integer,
  add column if not exists age_maximum integer,
  add column if not exists eligible_categories text[] not null default '{}';
alter table public.opportunities drop constraint if exists opportunities_age_range_check;
alter table public.opportunities add constraint opportunities_age_range_check check (age_minimum is null or age_minimum >= 0) not valid;
alter table public.opportunities drop constraint if exists opportunities_age_order_check;
alter table public.opportunities add constraint opportunities_age_order_check check (age_minimum is null or age_maximum is null or age_maximum >= age_minimum) not valid;
alter table public.scholarships drop constraint if exists scholarships_age_range_check;
alter table public.scholarships add constraint scholarships_age_range_check check (age_minimum is null or age_minimum >= 0) not valid;
alter table public.scholarships drop constraint if exists scholarships_age_order_check;
alter table public.scholarships add constraint scholarships_age_order_check check (age_minimum is null or age_maximum is null or age_maximum >= age_minimum) not valid;
create index if not exists opportunities_qualification_idx on public.opportunities using gin (to_tsvector('simple', coalesce(minimum_qualification,'')));
create index if not exists scholarships_qualification_idx on public.scholarships using gin (to_tsvector('simple', coalesce(minimum_qualification,'')));
create index if not exists opportunities_categories_idx on public.opportunities using gin (eligible_categories);
create index if not exists scholarships_categories_idx on public.scholarships using gin (eligible_categories);
