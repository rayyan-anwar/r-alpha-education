-- Independent two-person review for public editorial publication.
create table if not exists public.editorial_review_requests (
  id uuid primary key default gen_random_uuid(),
  table_name text not null check (table_name in ('opportunities','scholarships','exam_events','courses')),
  record_id uuid not null,
  submitted_by uuid not null references auth.users(id) on delete restrict,
  submitted_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  reviewer_note text check (reviewer_note is null or char_length(reviewer_note) <= 1200),
  constraint editorial_review_decision_fields check (
    (status = 'pending' and reviewed_by is null and reviewed_at is null)
    or (status in ('approved','rejected') and reviewed_by is not null and reviewed_at is not null)
  )
);
create unique index if not exists editorial_review_one_pending_idx
  on public.editorial_review_requests(table_name, record_id) where status = 'pending';
create index if not exists editorial_review_queue_idx
  on public.editorial_review_requests(status, submitted_at);

alter table public.editorial_review_requests enable row level security;
revoke all on public.editorial_review_requests from anon, authenticated;
grant select on public.editorial_review_requests to authenticated;
create policy editorial_review_requests_editor_read
  on public.editorial_review_requests for select to authenticated
  using (private.has_role('editor') or private.has_role('admin'));

create or replace function public.submit_editorial_review(p_table_name text, p_record_id uuid)
returns uuid
language plpgsql
security definer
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
security definer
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
  if p_decision = 'approved' then
    if review_row.table_name = 'courses' then
      execute 'update public.courses set status = $1, reviewed_by = $2, reviewed_at = now(), published_at = now(), updated_at = now() where id = $3 and status = $4'
        using 'published', actor, review_row.record_id, 'draft';
    else
      execute format('update public.%I set status = $1, reviewed_by = $2, reviewed_at = now(), verified_at = now()%s where id = $3 and status = $4',
        review_row.table_name,
        case when review_row.table_name in ('opportunities','scholarships') then ', updated_at = now()' else '' end)
        using 'published', actor, review_row.record_id, 'draft';
    end if;
    get diagnostics affected = row_count;
    if affected <> 1 then raise exception 'draft changed or no longer available'; end if;
  end if;
  update public.editorial_review_requests
    set status = p_decision,
        reviewed_by = actor,
        reviewed_at = now(),
        reviewer_note = nullif(left(coalesce(p_reviewer_note,''),1200),'')
    where id = p_request_id and status = 'pending';
end;
$function$;

revoke all on function public.submit_editorial_review(text, uuid) from public, anon;
revoke all on function public.review_editorial_submission(uuid, text, text) from public, anon;
grant execute on function public.submit_editorial_review(text, uuid) to authenticated;
grant execute on function public.review_editorial_submission(uuid, text, text) to authenticated;
