-- Cover the sender foreign key for message ownership lookups and deletion checks.
create index if not exists course_messages_sender_id_idx on public.course_messages(sender_id);
