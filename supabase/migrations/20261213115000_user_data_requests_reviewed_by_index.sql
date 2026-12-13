create index if not exists user_data_requests_reviewed_by_idx
  on public.user_data_requests (reviewed_by);
