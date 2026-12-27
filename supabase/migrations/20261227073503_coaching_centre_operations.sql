create table if not exists public.coaching_batches (
 id uuid primary key default gen_random_uuid(), centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 course_id uuid references public.coaching_courses(id) on delete set null,
 title text not null check (char_length(btrim(title)) between 2 and 160), start_date date, end_date date,
 capacity integer check (capacity is null or capacity between 1 and 100000),
 timetable text not null default '' check (char_length(timetable) <= 1200),
 status text not null default 'active' check (status in ('draft','active','completed','archived')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check (start_date is null or end_date is null or end_date >= start_date)
);
create table if not exists public.coaching_students (
 id uuid primary key default gen_random_uuid(), centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 batch_id uuid references public.coaching_batches(id) on delete set null, student_user_id uuid references auth.users(id) on delete set null,
 full_name text not null check (char_length(btrim(full_name)) between 2 and 120),
 email text not null check (char_length(email) <= 254), phone text not null check (char_length(phone) between 7 and 24),
 admission_date date not null default current_date, status text not null default 'active' check (status in ('active','paused','completed','withdrawn')),
 created_at timestamptz not null default now(), unique (centre_id, email)
);
create table if not exists public.coaching_staff (
 id uuid primary key default gen_random_uuid(), centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 full_name text not null check (char_length(btrim(full_name)) between 2 and 120),
 email text not null check (char_length(email) <= 254), phone text check (phone is null or char_length(phone) between 7 and 24),
 designation text not null default 'Faculty' check (char_length(designation) <= 100),
 status text not null default 'active' check (status in ('active','inactive')), created_at timestamptz not null default now(),
 unique (centre_id, email)
);
create table if not exists public.coaching_attendance (
 id uuid primary key default gen_random_uuid(), centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 batch_id uuid references public.coaching_batches(id) on delete set null, student_id uuid not null references public.coaching_students(id) on delete cascade,
 session_date date not null default current_date, status text not null check (status in ('present','absent','late','excused')),
 marked_by uuid not null references auth.users(id), marked_at timestamptz not null default now(), unique (student_id, session_date)
);
create table if not exists public.coaching_fee_records (
 id uuid primary key default gen_random_uuid(), centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 student_id uuid not null references public.coaching_students(id) on delete cascade,
 amount_inr integer not null check (amount_inr > 0 and amount_inr <= 10000000), due_date date, paid_at timestamptz,
 payment_reference text check (payment_reference is null or char_length(payment_reference) <= 180),
 status text not null default 'due' check (status in ('due','paid','waived')),
 notes text not null default '' check (char_length(notes) <= 500), created_at timestamptz not null default now()
);
create table if not exists public.coaching_announcements (
 id uuid primary key default gen_random_uuid(), centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 title text not null check (char_length(btrim(title)) between 3 and 160),
 body text not null check (char_length(btrim(body)) between 3 and 3000),
 audience text not null default 'students' check (audience in ('students','staff','everyone')),
 published_at timestamptz, created_by uuid not null references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.coaching_live_sessions (
 id uuid primary key default gen_random_uuid(), centre_id uuid not null references public.coaching_centres(id) on delete cascade,
 batch_id uuid references public.coaching_batches(id) on delete set null,
 title text not null check (char_length(btrim(title)) between 3 and 180),
 starts_at timestamptz not null, ends_at timestamptz not null,
 meeting_url text not null check (meeting_url ~ '^https://'),
 status text not null default 'scheduled' check (status in ('scheduled','live','completed','cancelled')),
 created_at timestamptz not null default now(), check (ends_at > starts_at)
);
create index if not exists coaching_batches_centre_idx on public.coaching_batches(centre_id,status);
create index if not exists coaching_students_centre_idx on public.coaching_students(centre_id,status);
create index if not exists coaching_staff_centre_idx on public.coaching_staff(centre_id,status);
create index if not exists coaching_attendance_date_idx on public.coaching_attendance(centre_id,session_date desc);
create index if not exists coaching_fees_status_idx on public.coaching_fee_records(centre_id,status,due_date);
create index if not exists coaching_announcements_published_idx on public.coaching_announcements(centre_id,published_at desc);
create index if not exists coaching_live_sessions_start_idx on public.coaching_live_sessions(centre_id,starts_at);
alter table public.coaching_batches enable row level security;
alter table public.coaching_students enable row level security;
alter table public.coaching_staff enable row level security;
alter table public.coaching_attendance enable row level security;
alter table public.coaching_fee_records enable row level security;
alter table public.coaching_announcements enable row level security;
alter table public.coaching_live_sessions enable row level security;
create policy coaching_batches_owner_all on public.coaching_batches for all to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_batches_student_read on public.coaching_batches for select to authenticated using (exists (select 1 from public.coaching_students s where s.batch_id=public.coaching_batches.id and s.student_user_id=(select auth.uid())));
create policy coaching_students_owner_all on public.coaching_students for all to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_students_student_read on public.coaching_students for select to authenticated using (student_user_id=(select auth.uid()));
create policy coaching_staff_owner_all on public.coaching_staff for all to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_attendance_owner_all on public.coaching_attendance for all to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_attendance_student_read on public.coaching_attendance for select to authenticated using (exists (select 1 from public.coaching_students s where s.id=student_id and s.student_user_id=(select auth.uid())));
create policy coaching_fee_records_owner_all on public.coaching_fee_records for all to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_fee_records_student_read on public.coaching_fee_records for select to authenticated using (exists (select 1 from public.coaching_students s where s.id=student_id and s.student_user_id=(select auth.uid())));
create policy coaching_announcements_owner_all on public.coaching_announcements for all to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_announcements_student_read on public.coaching_announcements for select to authenticated using (published_at is not null and published_at<=now() and audience in ('students','everyone') and exists (select 1 from public.coaching_students s where s.centre_id=public.coaching_announcements.centre_id and s.student_user_id=(select auth.uid())));
create policy coaching_live_sessions_owner_all on public.coaching_live_sessions for all to authenticated using (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin')) with check (exists (select 1 from public.coaching_centres c where c.id=centre_id and c.owner_id=(select auth.uid())) or private.has_role('admin'));
create policy coaching_live_sessions_student_read on public.coaching_live_sessions for select to authenticated using (exists (select 1 from public.coaching_students s where s.batch_id=public.coaching_live_sessions.batch_id and s.student_user_id=(select auth.uid())));
grant select,insert,update,delete on public.coaching_batches,public.coaching_students,public.coaching_staff,public.coaching_attendance,public.coaching_fee_records,public.coaching_announcements,public.coaching_live_sessions to authenticated;
