-- Tighten the independent review gate: invoker RPCs plus a DB trigger prevent direct REST publication.
create or replace function public.submit_editorial_review(p_table_name text, p_record_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  actor uuid := auth.uid();
  record_exists boolean;
  request_id uuid;
begin
  if actor is null or not (private.has_role('editor') or private.has_role('admin')) then
    raise exception 'editor role required';
  end if;
  if p_table_name not in ('opportunities','scholarships','exam_events','courses') then
    raise exception 'unsupported editorial table';
  end if;
  execute format('select exists (select 1 from public.%I where id = $1 and status = $2)', p_table_name)
    into record_exists using p_record_id, 'draft';
  if not record_exists then raise exception 'draft record not found'; end if;
  insert into public.editorial_review_requests(table_name, record_id, submitted_by)
    values (p_table_name, p_record_id, actor)
    returning id into request_id;
  return request_id;
end;
$function$;

create or replace function public.review_editorial_submission(
  p_request_id uuid,
  p_decision text,
  p_reviewer_note text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  actor uuid := auth.uid();
  review_row public.editorial_review_requests%rowtype;
  affected integer;
begin
  if actor is null or not (private.has_role('editor') or private.has_role('admin')) then
    raise exception 'editor role required';
  end if;
  if p_decision not in ('approved','rejected') then
    raise exception 'invalid review decision';
  end if;
  select * into review_row
    from public.editorial_review_requests
    where id = p_request_id and status = 'pending'
    for update;
  if not found then raise exception 'pending review not found'; end if;
  if review_row.submitted_by = actor then
    raise exception 'submitter cannot review their own submission';
  end if;

  update public.editorial_review_requests
    set status = p_decision,
        reviewed_by = actor,
        reviewed_at = now(),
        reviewer_note = nullif(left(coalesce(p_reviewer_note,''),1200),'')
    where id = p_request_id and status = 'pending';

  if p_decision = 'approved' then
    if review_row.table_name = 'courses' then
      update public.courses
        set status = 'published', reviewed_by = actor, reviewed_at = now(),
            published_at = now(), updated_at = now()
        where id = review_row.record_id and status = 'draft';
    elsif review_row.table_name in ('opportunities','scholarships') then
      execute format('update public.%I set status = $1, reviewed_by = $2, reviewed_at = now(), verified_at = now(), updated_at = now() where id = $3 and status = $4', review_row.table_name)
        using 'published', actor, review_row.record_id, 'draft';
    else
      update public.exam_events
        set status = 'published', reviewed_by = actor, reviewed_at = now(), verified_at = now()
        where id = review_row.record_id and status = 'draft';
    end if;
    get diagnostics affected = row_count;
    if affected <> 1 then raise exception 'draft changed or no longer available'; end if;
  end if;
end;
$function$;

revoke all on function public.submit_editorial_review(text, uuid) from public, anon;
revoke all on function public.review_editorial_submission(uuid, text, text) from public, anon;
grant execute on function public.submit_editorial_review(text, uuid) to authenticated;
grant execute on function public.review_editorial_submission(uuid, text, text) to authenticated;

drop policy if exists editorial_review_requests_submit on public.editorial_review_requests;
drop policy if exists editorial_review_requests_second_person_update on public.editorial_review_requests;
create policy editorial_review_requests_submit
  on public.editorial_review_requests for insert to authenticated
  with check (
    (private.has_role('editor') or private.has_role('admin'))
    and submitted_by = (select auth.uid())
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
  );
create policy editorial_review_requests_second_person_update
  on public.editorial_review_requests for update to authenticated
  using (
    status = 'pending'
    and submitted_by <> (select auth.uid())
    and (private.has_role('editor') or private.has_role('admin'))
  )
  with check (
    status in ('approved','rejected')
    and submitted_by <> (select auth.uid())
    and reviewed_by = (select auth.uid())
    and reviewed_at is not null
    and (private.has_role('editor') or private.has_role('admin'))
  );

revoke all on public.editorial_review_requests from anon, authenticated;
grant select on public.editorial_review_requests to authenticated;
grant insert (table_name, record_id, submitted_by) on public.editorial_review_requests to authenticated;
grant update (status, reviewed_by, reviewed_at, reviewer_note) on public.editorial_review_requests to authenticated;

create or replace function private.enforce_editorial_publication_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if old.status = 'draft' and new.status = 'published' then
    if not exists (
      select 1 from public.editorial_review_requests r
      where r.table_name = tg_table_name
        and r.record_id = new.id
        and r.status = 'approved'
        and r.reviewed_by = auth.uid()
        and r.submitted_by <> auth.uid()
    ) then
      raise exception 'independent editorial approval is required before publication';
    end if;
  end if;
  return new;
end;
$function$;
revoke all on function private.enforce_editorial_publication_review() from public, anon, authenticated;

drop trigger if exists opportunities_independent_publication on public.opportunities;
create trigger opportunities_independent_publication before update of status on public.opportunities
for each row execute function private.enforce_editorial_publication_review();
drop trigger if exists scholarships_independent_publication on public.scholarships;
create trigger scholarships_independent_publication before update of status on public.scholarships
for each row execute function private.enforce_editorial_publication_review();
drop trigger if exists exam_events_independent_publication on public.exam_events;
create trigger exam_events_independent_publication before update of status on public.exam_events
for each row execute function private.enforce_editorial_publication_review();
drop trigger if exists courses_independent_publication on public.courses;
create trigger courses_independent_publication before update of status on public.courses
for each row execute function private.enforce_editorial_publication_review();
