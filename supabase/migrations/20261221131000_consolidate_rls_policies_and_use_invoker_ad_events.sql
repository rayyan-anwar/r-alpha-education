-- Consolidate overlapping RLS policies without changing intended access.
-- The public pages may read active/published material; authenticated users get
-- their own drafts plus editorial access; mutations remain role-gated.

-- Catalogue
drop policy if exists education_catalog_editor_manage on public.education_catalog_nodes;
drop policy if exists education_catalog_active_read on public.education_catalog_nodes;
create policy education_catalog_public_active_read
  on public.education_catalog_nodes for select to anon using (is_active);
create policy education_catalog_authenticated_read
  on public.education_catalog_nodes for select to authenticated
  using (is_active or private.has_role('editor') or private.has_role('admin'));
create policy education_catalog_editor_insert
  on public.education_catalog_nodes for insert to authenticated
  with check (private.has_role('editor') or private.has_role('admin'));
create policy education_catalog_editor_update
  on public.education_catalog_nodes for update to authenticated
  using (private.has_role('editor') or private.has_role('admin'))
  with check (private.has_role('editor') or private.has_role('admin'));
create policy education_catalog_editor_delete
  on public.education_catalog_nodes for delete to authenticated
  using (private.has_role('editor') or private.has_role('admin'));

-- Question banks
drop policy if exists question_banks_editor_manage on public.question_banks;
drop policy if exists question_banks_author_insert on public.question_banks;
drop policy if exists question_banks_author_read on public.question_banks;
drop policy if exists question_banks_published_read on public.question_banks;
drop policy if exists question_banks_author_update on public.question_banks;
create policy question_banks_public_read
  on public.question_banks for select to anon using (status = 'published');
create policy question_banks_authenticated_read
  on public.question_banks for select to authenticated
  using (status = 'published' or created_by = (select auth.uid()) or private.has_role('editor') or private.has_role('admin'));
create policy question_banks_author_or_editor_insert
  on public.question_banks for insert to authenticated
  with check (
    private.has_role('admin') or private.has_role('editor')
    or (
      created_by = (select auth.uid())
      and private.has_role('teacher')
      and exists (
        select 1 from public.teacher_profiles tp
        where tp.user_id = (select auth.uid()) and tp.approved = true
      )
    )
  );
create policy question_banks_author_or_editor_update
  on public.question_banks for update to authenticated
  using (
    private.has_role('admin') or private.has_role('editor')
    or (created_by = (select auth.uid()) and status in ('draft','in_review') and private.has_role('teacher'))
  )
  with check (
    private.has_role('admin') or private.has_role('editor')
    or (created_by = (select auth.uid()) and status in ('draft','in_review'))
  );
create policy question_banks_editor_delete
  on public.question_banks for delete to authenticated
  using (private.has_role('admin') or private.has_role('editor'));

-- Question items
drop policy if exists question_items_editor_manage on public.question_items;
drop policy if exists question_items_author_insert on public.question_items;
drop policy if exists question_items_author_read on public.question_items;
drop policy if exists question_items_published_read on public.question_items;
drop policy if exists question_items_author_update on public.question_items;
create policy question_items_public_read
  on public.question_items for select to anon using (status = 'published');
create policy question_items_authenticated_read
  on public.question_items for select to authenticated
  using (status = 'published' or created_by = (select auth.uid()) or private.has_role('editor') or private.has_role('admin'));
create policy question_items_author_or_editor_insert
  on public.question_items for insert to authenticated
  with check (
    private.has_role('admin') or private.has_role('editor')
    or (
      created_by = (select auth.uid())
      and private.has_role('teacher')
      and exists (
        select 1 from public.teacher_profiles tp
        where tp.user_id = (select auth.uid()) and tp.approved = true
      )
    )
  );
create policy question_items_author_or_editor_update
  on public.question_items for update to authenticated
  using (
    private.has_role('admin') or private.has_role('editor')
    or (created_by = (select auth.uid()) and status in ('draft','in_review') and private.has_role('teacher'))
  )
  with check (
    private.has_role('admin') or private.has_role('editor')
    or (created_by = (select auth.uid()) and status in ('draft','in_review'))
  );
create policy question_items_editor_delete
  on public.question_items for delete to authenticated
  using (private.has_role('admin') or private.has_role('editor'));

-- Campaign read policy: anonymous users see live campaigns only; administrators
-- can see all campaigns. Separate mutation policies avoid a broad ALL policy.
drop policy if exists ad_campaigns_admin_all on public.ad_campaigns;
drop policy if exists ad_campaigns_public_live on public.ad_campaigns;
create policy ad_campaigns_public_live_read
  on public.ad_campaigns for select to anon
  using (status='approved' and starts_at<=now() and (ends_at is null or ends_at>now()));
create policy ad_campaigns_authenticated_read
  on public.ad_campaigns for select to authenticated
  using (
    (status='approved' and starts_at<=now() and (ends_at is null or ends_at>now()))
    or private.has_role('admin')
  );
create policy ad_campaigns_admin_insert
  on public.ad_campaigns for insert to authenticated
  with check (private.has_role('admin'));
create policy ad_campaigns_admin_update
  on public.ad_campaigns for update to authenticated
  using (private.has_role('admin')) with check (private.has_role('admin'));
create policy ad_campaigns_admin_delete
  on public.ad_campaigns for delete to authenticated
  using (private.has_role('admin'));

-- Anonymous ad tracking remains possible, but uses invoker rights and a narrow
-- RLS policy that only permits events for currently live practice placements.
drop policy if exists ad_events_insert_public on public.ad_events;
drop policy if exists ad_events_insert_valid_campaign on public.ad_events;
create policy ad_events_insert_valid_campaign
  on public.ad_events for insert to anon, authenticated
  with check (
    event_type in ('impression','click')
    and placement='practice_top'
    and session_key ~ '^[A-Za-z0-9_-]{8,100}$'
    and exists (
      select 1 from public.ad_campaigns c
      where c.id=campaign_id and c.status='approved'
        and c.starts_at<=now() and (c.ends_at is null or c.ends_at>now())
        and c.placement='practice_top'
    )
  );
grant insert on public.ad_events to anon, authenticated;
create or replace function public.record_ad_event(
  p_campaign_id uuid,p_event_type text,p_placement text,p_session_key text
)
returns void language plpgsql security invoker set search_path=''
as $function$
begin
  if p_event_type not in ('impression','click')
     or p_placement <> 'practice_top'
     or p_session_key !~ '^[A-Za-z0-9_-]{8,100}$' then
    raise exception 'invalid ad event';
  end if;
  if not exists (
    select 1 from public.ad_campaigns
    where id=p_campaign_id and status='approved'
      and starts_at<=now() and (ends_at is null or ends_at>now())
      and placement='practice_top'
  ) then raise exception 'campaign is not active'; end if;
  insert into public.ad_events(campaign_id,event_type,placement,session_key)
  values(p_campaign_id,p_event_type,p_placement,p_session_key)
  on conflict (campaign_id,event_type,session_key) do nothing;
end;
$function$;
revoke all on function public.record_ad_event(uuid,text,text,text) from public;
grant execute on function public.record_ad_event(uuid,text,text,text) to anon, authenticated;

-- These old role-check wrappers are no longer needed; the server route reads the
-- signed-in user's own role rows under RLS instead.
drop function if exists public.can_manage_ad_campaigns();
drop function if exists public.can_review_partner_submissions();
