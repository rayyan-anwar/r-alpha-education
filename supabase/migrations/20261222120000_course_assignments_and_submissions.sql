create table public.course_assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete restrict,
  title text not null check (length(btrim(title)) between 3 and 160),
  instructions text not null default '' check (length(instructions) <= 12000),
  due_at timestamptz,
  max_score numeric(8,2) not null default 100 check (max_score > 0 and max_score <= 100000),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index course_assignments_course_status_idx on public.course_assignments(course_id,status,due_at);
create index course_assignments_teacher_created_idx on public.course_assignments(teacher_id,created_at desc);
alter table public.course_assignments enable row level security;
grant select on public.course_assignments to anon, authenticated;
grant insert,update,delete on public.course_assignments to authenticated;
create policy course_assignments_student_read on public.course_assignments
for select to authenticated using (
  status='published' and exists (
    select 1 from public.course_enrollments e
    where e.course_id=course_assignments.course_id and e.user_id=(select auth.uid())
  )
);
create policy course_assignments_teacher_read on public.course_assignments
for select to authenticated using (
  teacher_id=(select auth.uid()) or private.has_role('admin') or private.has_role('editor')
);
create policy course_assignments_teacher_insert on public.course_assignments
for insert to authenticated with check (
  teacher_id=(select auth.uid())
  and private.has_role('teacher')
  and exists (select 1 from public.teacher_profiles tp where tp.user_id=(select auth.uid()) and tp.approved=true)
  and exists (select 1 from public.courses c where c.id=course_assignments.course_id and c.instructor_id=(select auth.uid()))
);
create policy course_assignments_teacher_update on public.course_assignments
for update to authenticated using (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.courses c where c.id=course_assignments.course_id and c.instructor_id=(select auth.uid()))
) with check (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.courses c where c.id=course_assignments.course_id and c.instructor_id=(select auth.uid()))
);
create policy course_assignments_teacher_delete on public.course_assignments
for delete to authenticated using (
  teacher_id=(select auth.uid()) and private.has_role('teacher')
  and exists (select 1 from public.courses c where c.id=course_assignments.course_id and c.instructor_id=(select auth.uid()))
);

create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.course_assignments(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  answer_text text not null default '' check (length(answer_text) <= 30000),
  attachment_url text check (attachment_url is null or attachment_url ~ '^https://'),
  status text not null default 'submitted' check (status in ('submitted','graded','returned')),
  score numeric(8,2) check (score is null or score >= 0),
  feedback text check (feedback is null or length(feedback) <= 12000),
  submitted_at timestamptz not null default now(),
  graded_by uuid references auth.users(id) on delete set null,
  graded_at timestamptz,
  unique (assignment_id,student_id)
);
create index assignment_submissions_student_date_idx on public.assignment_submissions(student_id,submitted_at desc);
create index assignment_submissions_assignment_status_idx on public.assignment_submissions(assignment_id,status);
alter table public.assignment_submissions enable row level security;
grant select,insert,update on public.assignment_submissions to authenticated;
create policy assignment_submissions_student_read on public.assignment_submissions
for select to authenticated using (student_id=(select auth.uid()));
create policy assignment_submissions_teacher_read on public.assignment_submissions
for select to authenticated using (
  exists (select 1 from public.course_assignments a where a.id=assignment_submissions.assignment_id and a.teacher_id=(select auth.uid()))
  or private.has_role('admin') or private.has_role('editor')
);
create policy assignment_submissions_student_insert on public.assignment_submissions
for insert to authenticated with check (
  student_id=(select auth.uid())
  and exists (
    select 1 from public.course_assignments a
    join public.course_enrollments e on e.course_id=a.course_id
    where a.id=assignment_submissions.assignment_id and a.status='published'
      and e.user_id=(select auth.uid())
      and (a.due_at is null or a.due_at >= now())
  )
);
create policy assignment_submissions_teacher_grade on public.assignment_submissions
for update to authenticated using (
  exists (select 1 from public.course_assignments a where a.id=assignment_submissions.assignment_id and a.teacher_id=(select auth.uid()))
  and private.has_role('teacher')
) with check (
  exists (select 1 from public.course_assignments a where a.id=assignment_submissions.assignment_id and a.teacher_id=(select auth.uid()))
  and private.has_role('teacher')
  and (score is null or score <= (select a.max_score from public.course_assignments a where a.id=assignment_submissions.assignment_id))
  and (graded_by is null or graded_by=(select auth.uid()))
);
