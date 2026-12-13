alter table public.exam_events
  drop constraint if exists exam_events_date_status_event_date_check;
alter table public.exam_events
  add constraint exam_events_date_status_event_date_check
  check (date_status = 'notice_only' or event_date is not null);
