create or replace function public.list_exam_notice_candidates()
returns table (
  id uuid,
  authority_name text,
  authority_url text,
  title text,
  exam_name text,
  notice_type text,
  canonical_url text,
  extracted_dates jsonb,
  source_excerpt text,
  content_hash text,
  verification_status text,
  last_seen_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('admin','editor')
  ) then
    raise exception 'editor access required' using errcode = '42501';
  end if;
  return query
  select c.id, s.authority_name, s.listing_url, c.title, c.exam_name,
         c.notice_type, c.canonical_url, c.extracted_dates, c.source_excerpt,
         c.content_hash, c.verification_status, c.last_seen_at
  from public.exam_notice_candidates c
  join public.exam_source_registry s on s.id = c.source_id
  where c.publication_status = 'not_published'
    and c.verification_status in ('pending_review','verified_official')
  order by c.last_seen_at desc
  limit 100;
end;
$$;

create or replace function public.review_exam_notice_candidate(
  p_candidate_id uuid,
  p_decision text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('admin','editor')
  ) then
    raise exception 'editor access required' using errcode = '42501';
  end if;
  if p_decision not in ('verified_official','rejected') then
    raise exception 'invalid candidate decision' using errcode = '22023';
  end if;
  update public.exam_notice_candidates
  set verification_status = p_decision,
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      review_note = left(coalesce(p_note,''),1200)
  where id = p_candidate_id
    and publication_status = 'not_published'
    and verification_status in ('pending_review','verified_official');
  if not found then
    raise exception 'candidate not found or no longer reviewable' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.list_exam_notice_candidates() from public, anon;
revoke all on function public.review_exam_notice_candidate(uuid,text,text) from public, anon;
grant execute on function public.list_exam_notice_candidates() to authenticated;
grant execute on function public.review_exam_notice_candidate(uuid,text,text) to authenticated;
