-- Recovered migration file for the applied remote schema change.
alter table public.teacher_profiles
  add column if not exists tagline text,
  add column if not exists avatar_url text,
  add column if not exists youtube_url text,
  add column if not exists instagram_url text,
  add column if not exists linkedin_url text,
  add column if not exists website_url text,
  add column if not exists telegram_url text,
  add column if not exists other_links jsonb not null default '[]'::jsonb;
alter table public.teacher_profiles
  add constraint teacher_profiles_tagline_length check (tagline is null or char_length(tagline) <= 160),
  add constraint teacher_profiles_avatar_https check (avatar_url is null or avatar_url ~ '^https://'),
  add constraint teacher_profiles_youtube_https check (youtube_url is null or youtube_url ~ '^https://'),
  add constraint teacher_profiles_instagram_https check (instagram_url is null or instagram_url ~ '^https://'),
  add constraint teacher_profiles_linkedin_https check (linkedin_url is null or linkedin_url ~ '^https://'),
  add constraint teacher_profiles_website_https check (website_url is null or website_url ~ '^https://'),
  add constraint teacher_profiles_telegram_https check (telegram_url is null or telegram_url ~ '^https://'),
  add constraint teacher_profiles_other_links_shape check (jsonb_typeof(other_links) = 'array' and jsonb_array_length(other_links) <= 5);
create table if not exists public.teacher_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, teacher_id),
  constraint teacher_follows_no_self_follow check (follower_id <> teacher_id)
);
create index if not exists teacher_follows_teacher_created_idx on public.teacher_follows (teacher_id, created_at desc);
alter table public.teacher_follows enable row level security;
create policy teacher_profiles_update_self_approved on public.teacher_profiles for update to authenticated
  using (user_id = (select auth.uid()) and approved = true)
  with check (user_id = (select auth.uid()) and approved = true);
create policy teacher_follows_select_own on public.teacher_follows for select to authenticated
  using (follower_id = (select auth.uid()));
create policy teacher_follows_insert_approved_teacher on public.teacher_follows for insert to authenticated
  with check (follower_id = (select auth.uid()) and teacher_id <> (select auth.uid()) and exists (
    select 1 from public.teacher_profiles tp where tp.user_id = teacher_follows.teacher_id and tp.approved = true
  ));
create policy teacher_follows_delete_own on public.teacher_follows for delete to authenticated
  using (follower_id = (select auth.uid()));
grant update (display_name, subjects, bio, tagline, avatar_url, youtube_url, instagram_url,
  linkedin_url, website_url, telegram_url, other_links, updated_at) on public.teacher_profiles to authenticated;
grant select, insert, delete on public.teacher_follows to authenticated;
