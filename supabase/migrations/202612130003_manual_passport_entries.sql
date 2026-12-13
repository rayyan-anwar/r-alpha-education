-- Allow students to track a self-entered opportunity without inventing a public catalogue record.
alter table public.opportunity_applications
  alter column opportunity_id drop not null;

alter table public.opportunity_applications
  add column if not exists manual_title text,
  add column if not exists manual_organisation text,
  add column if not exists manual_source_url text,
  add column if not exists manual_deadline date;

alter table public.opportunity_applications
  drop constraint if exists opportunity_applications_user_id_opportunity_id_key;

create unique index if not exists opportunity_applications_user_opportunity_unique
  on public.opportunity_applications(user_id, opportunity_id)
  where opportunity_id is not null;

alter table public.opportunity_applications
  drop constraint if exists opportunity_applications_manual_entry_check;
alter table public.opportunity_applications
  add constraint opportunity_applications_manual_entry_check
  check (
    opportunity_id is not null or
    (manual_title is not null and length(trim(manual_title)) > 0
     and manual_organisation is not null and length(trim(manual_organisation)) > 0)
  );

alter table public.opportunity_applications
  drop constraint if exists opportunity_applications_manual_source_url_check;
alter table public.opportunity_applications
  add constraint opportunity_applications_manual_source_url_check
  check (manual_source_url is null or manual_source_url ~ '^https?://');

drop policy if exists passport_insert_own on public.opportunity_applications;
create policy passport_insert_own on public.opportunity_applications
  for insert to authenticated with check (
    user_id = (select auth.uid()) and (
      (opportunity_id is null and manual_title is not null and manual_organisation is not null)
      or exists (
        select 1 from public.opportunities o
        where o.id = opportunity_id and o.status in ('published', 'tentative')
      )
    )
  );

drop policy if exists passport_update_own on public.opportunity_applications;
create policy passport_update_own on public.opportunity_applications
  for update to authenticated using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid()) and (
      opportunity_id is null or exists (
        select 1 from public.opportunities o
        where o.id = opportunity_id and o.status in ('published', 'tentative')
      )
    )
  );
