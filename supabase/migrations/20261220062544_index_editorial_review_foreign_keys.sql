-- Cover reviewer and submitter foreign keys in the editorial review queue.
create index if not exists editorial_review_submitted_by_idx
  on public.editorial_review_requests(submitted_by);
create index if not exists editorial_review_reviewed_by_idx
  on public.editorial_review_requests(reviewed_by);
