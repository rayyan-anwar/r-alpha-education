-- Require draft-first creation for all editorial content; publication must pass the independent review gate.
create or replace function private.enforce_editorial_publication_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if tg_op = 'INSERT' then
    if new.status <> 'draft' then
      raise exception 'editorial records must be created as drafts and independently reviewed before publication';
    end if;
    return new;
  end if;

  if old.status not in ('published','tentative')
     and new.status in ('published','tentative') then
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

drop trigger if exists opportunities_independent_publication on public.opportunities;
create trigger opportunities_independent_publication
before insert or update of status on public.opportunities
for each row execute function private.enforce_editorial_publication_review();

drop trigger if exists scholarships_independent_publication on public.scholarships;
create trigger scholarships_independent_publication
before insert or update of status on public.scholarships
for each row execute function private.enforce_editorial_publication_review();

drop trigger if exists exam_events_independent_publication on public.exam_events;
create trigger exam_events_independent_publication
before insert or update of status on public.exam_events
for each row execute function private.enforce_editorial_publication_review();

drop trigger if exists courses_independent_publication on public.courses;
create trigger courses_independent_publication
before insert or update of status on public.courses
for each row execute function private.enforce_editorial_publication_review();
