create table if not exists public.coaching_centres (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '' check (char_length(description) <= 4000),
  logo_url text check (logo_url is null or logo_url ~ '^https://'),
  contact_email text not null check (char_length(contact_email) <= 254),
  phone text not null check (char_length(phone) between 7 and 24),
  website_url text check (website_url is null or website_url ~ '^https://'),
  address text not null check (char_length(address) <= 500),
  city text not null check (char_length(city) <= 100),
  state text not null check (char_length(state) <= 100),
  pincode text not null check (pincode ~ '^[0-9]{5,10}$'),
  delivery_modes text[] not null default array['offline']::text[] check (delivery_modes <@ array['online','offline','hybrid']::text[]),
  exam_categories text[] not null default '{}'::text[],
  verification_status text not null default 'pending_review' check (verification_status in ('pending_review','verified','rejected')),
  publication_status text not null default 'unpublished' check (publication_status in ('unpublished','published','suspended')),
  reviewer_note text check (reviewer_note is null or char_length(reviewer_note) <= 1000),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coaching_courses (
  id uuid primary key default gen_random_uuid(),
  centre_id uuid not null references public.coaching_centres(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 3 and 180),
  description text not null default '' check (char_length(description) <= 3000),
  exam_category text not null check (char_length(exam_category) <= 100),
  subject text not null default '' check (char_length(subject) <= 100),
  level text not null default '' check (char_length(level) <= 100),
  delivery_mode text not null check (delivery_mode in ('online','offline','hybrid')),
  fee_inr integer not null default 0 check (fee_inr >= 0),
  duration text not null default '' check (char_length(duration) <= 100),
  status text not null default 'pending_review' check (status in ('pending_review','published','rejected','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coaching_enquiries (
  id uuid primary key default gen_random_uuid(),
  centre_id uuid not null references public.coaching_centres(id) on delete cascade,
  course_id uuid references public.coaching_courses(id) on delete set null,
  student_id uuid references auth.users(id) on delete set null,
  student_name text not null check (char_length(btrim(student_name)) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) between 7 and 24),
  message text not null default '' check (char_length(message) <= 1500),
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);

create index if not exists coaching_centres_public_search_idx on public.coaching_centres (state, city, verification_status, publication_status);
create index if not exists coaching_centres_owner_idx on public.coaching_centres (owner_id);
create index if not exists coaching_courses_centre_idx on public.coaching_courses (centre_id, status);
create index if not exists coaching_enquiries_centre_idx on public.coaching_enquiries (centre_id, created_at desc);

alter table public.coaching_centres enable row level security;
alter table public.coaching_courses enable row level security;
alter table public.coaching_enquiries enable row level security;

drop policy if exists coaching_centres_public_read on public.coaching_centres;
create policy coaching_centres_public_read on public.coaching_centres for select to anon, authenticated using (verification_status = 'verified' and publication_status = 'published');
drop policy if exists coaching_centres_owner_read on public.coaching_centres;
create policy coaching_centres_owner_read on public.coaching_centres for select to authenticated using (owner_id = (select auth.uid()) or private.has_role('admin'));
drop policy if exists coaching_centres_owner_insert on public.coaching_centres;
create policy coaching_centres_owner_insert on public.coaching_centres for insert to authenticated with check (owner_id = (select auth.uid()) and verification_status = 'pending_review' and publication_status = 'unpublished' and reviewed_by is null and reviewed_at is null);
drop policy if exists coaching_centres_owner_update on public.coaching_centres;
create policy coaching_centres_owner_update on public.coaching_centres for update to authenticated using (owner_id = (select auth.uid()) or private.has_role('admin')) with check (owner_id = (select auth.uid()) or private.has_role('admin'));

drop policy if exists coaching_courses_public_read on public.coaching_courses;
create policy coaching_courses_public_read on public.coaching_courses for select to anon, authenticated using (status = 'published' and exists (select 1 from public.coaching_centres c where c.id = centre_id and c.verification_status = 'verified' and c.publication_status = 'published'));
drop policy if exists coaching_courses_owner_read on public.coaching_courses;
create policy coaching_courses_owner_read on public.coaching_courses for select to authenticated using (exists (select 1 from public.coaching_centres c where c.id = centre_id and c.owner_id = (select auth.uid())) or private.has_role('admin'));
drop policy if exists coaching_courses_owner_insert on public.coaching_courses;
create policy coaching_courses_owner_insert on public.coaching_courses for insert to authenticated with check (status = 'pending_review' and exists (select 1 from public.coaching_centres c where c.id = centre_id and c.owner_id = (select auth.uid()) and c.verification_status = 'verified'));
drop policy if exists coaching_courses_owner_update on public.coaching_courses;
create policy coaching_courses_owner_update on public.coaching_courses for update to authenticated using (exists (select 1 from public.coaching_centres c where c.id = centre_id and c.owner_id = (select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id = centre_id and c.owner_id = (select auth.uid())) or private.has_role('admin'));

drop policy if exists coaching_enquiries_student_insert on public.coaching_enquiries;
create policy coaching_enquiries_student_insert on public.coaching_enquiries for insert to authenticated with check (student_id = (select auth.uid()) and exists (select 1 from public.coaching_centres c where c.id = centre_id and c.verification_status = 'verified' and c.publication_status = 'published'));
drop policy if exists coaching_enquiries_owner_read on public.coaching_enquiries;
create policy coaching_enquiries_owner_read on public.coaching_enquiries for select to authenticated using (exists (select 1 from public.coaching_centres c where c.id = centre_id and c.owner_id = (select auth.uid())) or private.has_role('admin'));
drop policy if exists coaching_enquiries_owner_update on public.coaching_enquiries;
create policy coaching_enquiries_owner_update on public.coaching_enquiries for update to authenticated using (exists (select 1 from public.coaching_centres c where c.id = centre_id and c.owner_id = (select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id = centre_id and c.owner_id = (select auth.uid())) or private.has_role('admin'));

create or replace function public.protect_coaching_centre_review_fields()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null and not private.has_role('admin') then
    new.verification_status := old.verification_status;
    new.publication_status := old.publication_status;
    new.reviewer_note := old.reviewer_note;
    new.reviewed_by := old.reviewed_by;
    new.reviewed_at := old.reviewed_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists coaching_centres_protect_review_fields on public.coaching_centres;
create trigger coaching_centres_protect_review_fields before update on public.coaching_centres for each row execute function public.protect_coaching_centre_review_fields();

create or replace function public.protect_coaching_course_status()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null and not private.has_role('admin') then
    new.status := old.status;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists coaching_courses_protect_status on public.coaching_courses;
create trigger coaching_courses_protect_status before update on public.coaching_courses for each row execute function public.protect_coaching_course_status();

grant select on public.coaching_centres, public.coaching_courses to anon, authenticated;
grant insert, update, select on public.coaching_centres to authenticated;
grant insert, update, select on public.coaching_courses to authenticated;
grant insert, select, update on public.coaching_enquiries to authenticated;
