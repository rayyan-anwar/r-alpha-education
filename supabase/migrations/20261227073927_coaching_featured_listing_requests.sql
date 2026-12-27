alter table public.coaching_centres add column if not exists featured_until timestamptz;
create table if not exists public.coaching_promotion_requests (
 id uuid primary key default gen_random_uuid(),
 centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 package text not null check (package in ('featured_7_days','featured_30_days')),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 owner_note text not null default '' check (char_length(owner_note) <= 800),
 admin_note text check (admin_note is null or char_length(admin_note) <= 800),
 requested_at timestamptz not null default now(),
 reviewed_by uuid references auth.users(id),
 reviewed_at timestamptz
);
create index if not exists coaching_promotion_queue_idx on public.coaching_promotion_requests(status,requested_at);
alter table public.coaching_promotion_requests enable row level security;
create policy coaching_promotion_owner_read on public.coaching_promotion_requests for select to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_promotion_owner_insert on public.coaching_promotion_requests for insert to authenticated with check (status='pending' and reviewed_by is null and reviewed_at is null and exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid()) and c.verification_status='verified'));
create policy coaching_promotion_admin_update on public.coaching_promotion_requests for update to authenticated using (private.has_role('admin')) with check (private.has_role('admin'));
grant select,insert,update on public.coaching_promotion_requests to authenticated;
create or replace function public.protect_coaching_centre_review_fields()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null and not private.has_role('admin') then
    new.verification_status := old.verification_status;
    new.publication_status := old.publication_status;
    new.reviewer_note := old.reviewer_note;
    new.reviewed_by := old.reviewed_by;
    new.reviewed_at := old.reviewed_at;
    new.featured_until := old.featured_until;
  end if;
  new.updated_at := now();
  return new;
end;
$$;