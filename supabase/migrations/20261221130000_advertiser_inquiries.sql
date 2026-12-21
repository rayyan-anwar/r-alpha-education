create table if not exists public.ad_inquiries (
 id uuid primary key default gen_random_uuid(),
 organization text not null check (char_length(organization) between 2 and 140),
 contact_name text not null check (char_length(contact_name) between 2 and 120),
 email text not null check (char_length(email) <= 254),
 website text check (website is null or website ~ '^https://'),
 placement text not null check (placement in ('practice_top','course_inline','results_bottom')),
 budget_range text not null check (budget_range in ('under_5000','5000_25000','25000_100000','above_100000','discuss')),
 message text not null default '' check (char_length(message)<=1000),
 status text not null default 'new' check (status in ('new','contacted','closed')),
 created_at timestamptz not null default now()
);
alter table public.ad_inquiries enable row level security;
drop policy if exists ad_inquiry_public_submit on public.ad_inquiries;
create policy ad_inquiry_public_submit on public.ad_inquiries for insert to anon,authenticated with check (status='new');
drop policy if exists ad_inquiry_admin_read on public.ad_inquiries;
create policy ad_inquiry_admin_read on public.ad_inquiries for select to authenticated using (private.has_role('admin'));
grant insert on public.ad_inquiries to anon,authenticated;
grant select on public.ad_inquiries to authenticated;
