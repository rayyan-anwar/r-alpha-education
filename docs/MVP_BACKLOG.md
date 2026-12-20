# MVP Backlog

## Phase 1: public foundation
- [x] Initialize Next.js + TypeScript frontend.
- [x] Responsive homepage and shared navigation.
- [x] Separate Learning, Exam Preparation, Opportunities and Scholarships pages.
- [x] Product, verification, design and performance documentation.
- [x] ESLint, TypeScript, dependency audit and production build checks in CI (latest run #385 passed all steps).
- [x] R-Alpha design tokens, component rules and accessibility release checklist.
- [ ] Keyboard, screen-reader and mobile browser QA on physical devices.

## Phase 2: opportunity catalogue
- [x] Dedicated R-Alpha Education Supabase project created in Mumbai.
- [x] Apply initial schema, RLS policies and performance indexes.
- [x] Security advisor scan has no warning or critical findings; the latest scan reports one INFO-only finding for the intentionally server-private rate-limit table.
- [x] Basic editor workflow to create and publish manually verified opportunity drafts.
- [x] Draft creation, editing, review and publishing, audited withdrawal/archive and automatic expiry.
- [x] Admin-only published-record field correction editing for opportunities, scholarships, exam notices and courses; database audit history captures before/after values.
- [x] Guarded permanent deletion for terminal editorial records: admin-only, typed confirmation, dependency checks at database level and immutable delete audit.
- [x] Independent two-person review for opportunities, scholarships, exam notices and courses; the database rejects direct draft-to-published updates without a distinct reviewer.
- [x] Basic opportunity title/location/status and scholarship title/location search filters.
- [x] Advanced filters: qualification, age, state/location and eligible category.
- [x] Structured deadline-from/to filters for opportunities and scholarships.
- [x] Standardized Indian state and Union Territory suggestions added to opportunity/scholarship filters and editorial location fields; free text remains available for multi-state coverage.
- [x] Official source URL, eligibility, publication/deadline fields, status and verification timestamp.
- [x] Scholarship scheme table, RLS and manual draft/publish workflow.
- [x] Public opportunity and scholarship pages read only published/tentative database records; official directories remain clearly labelled.
- [x] Opportunity Passport: local use for guests and account-backed cross-device sync for signed-in students.
- [x] Daily India-time automatic expiry for published opportunities and scholarships.
- [x] In-app deadline reminders at 7, 3 and 1 day before a saved opportunity deadline, with private inbox and read state. Verified opportunity change alerts remain pending.

## Phase 3: exam practice and planning
- [x] Seven-day study roadmap with browser-local guest progress and account-backed progress sync.
- [x] Official exam source directory page with explicit no-unverified-dates rule.
- [x] Original mixed aptitude starter quiz with answer checking and explanations.
- [x] General topic checklist for syllabus planning (not an official exam-specific syllabus).
- [x] Exam notice data model with confirmed/tentative/notice-only states and official source metadata.
- [x] Basic editor workflow to draft and publish manually verified exam notices.
- [x] Public calendar renders only published exam notices and their source links.
- [ ] Expand beyond the original 24-question mixed set into exam-specific topic banks with reviewed provenance.
- [x] Timed 15-minute, 24-question mixed starter mock with automatic timeout and answer explanations.
- [x] Configurable section-based mock-test engine with marks-per-correct, negative-mark support, section breakdown, server-side answer-key scoring and database rate limiting. The current starter config uses no penalty; exam-specific configs and reviewed question banks remain pending.
- [x] Authenticated quiz attempts saved server-side with per-user RLS and recent history.
- [x] Starter-mock analytics: attempt history, average/best accuracy and topic-level performance for the original mixed question set.
- [ ] Exam-specific analytics across independently reviewed question banks.
- [ ] Content licensing and provenance checks.

## Phase 4: accounts and learning
- [x] Course catalogue schema with RLS, editor draft/publish workflow and public search/filter page.
- [x] Private saved-course list with per-user RLS and dashboard access.
- [x] Free/paid course labels, INR pricing metadata and optional approved teacher assignment.
- [x] Approved teacher workspace to submit course drafts for editorial review and track own listings.
- [x] Course sections and lesson metadata, published lesson access, free-course enrolment and per-lesson progress tracking.
- [ ] Recorded lesson file hosting, live class scheduling, paid enrolment and payment processing.
- [x] Email magic-link authentication foundation using Supabase SSR.
- [x] Google and Facebook OAuth sign-in actions and login options; provider credentials/configuration remain external.
- [x] Email/password signup and login, email magic-link login, safe post-login redirects and clear callback failure messaging.
- [x] Protected student dashboard, account profile and sign-out.
- [x] Student role assigned automatically at registration; role grants protected from client writes.
- [x] Teacher application form, admin-only transactional approval/rejection, automatic teacher role grant and public approved-teacher directory.
- [ ] Finish Auth redirect/email configuration, add Google/Facebook OAuth credentials, and test real sign-in end to end with separate accounts.
- [x] Private saved-course list and student dashboard entry.


## Phase 5: administration and production readiness
- [x] Editorial dashboard for opportunity and exam notice drafts.
- [x] Role-checked editorial writes and admin-only teacher moderation.
- [x] Document first-owner admin provisioning procedure.
- [x] Immutable database audit history for insert/update/delete changes to courses, opportunities, exam notices and scholarships.
- [x] Inline editing for draft opportunities, scholarships, exam notices and courses, with field validation and editor-role checks. Admins can inspect before/after audit values and withdraw/archive published content.
- [x] Published-record field correction editing and admin-only withdrawal/archive controls; before/after values are retained in the audit trail.
- [x] Guarded permanent hard-delete workflow for terminal editorial records; admin-only, typed confirmation, database dependency protection and immutable audit. Legal account-data retention remains a separate release requirement.
- [x] Independent two-person review gate enforced by database RPCs, RLS and publication triggers.
- [x] Pre-launch privacy notice and terms pages added with explicit legal-review caveat.
- [x] Student self-service export/correction/deletion request submission and admin review queue.
- [ ] Final legal approval, consent flows and published retention/deletion schedule.
- [x] Per-user notification preference storage schema and student settings UI.
- [x] Scheduled database worker for in-app deadline notifications. Email, push and WhatsApp delivery integrations remain pending.
- [x] Editorial audit log capture, admin-only read policy and recent-history viewer.
- [x] Authenticated per-user API rate limiting for quiz submissions (10/minute), Passport (30/minute) and study progress (60/minute) via a server-side database function.
- [ ] Backup/restore drills and production monitoring.
- [ ] Security, accessibility, performance and recovery testing, including account isolation and data deletion.
- [x] Supabase security advisor: no warning or critical security findings at last scan.
- [x] Production deployment is READY on the canonical Vercel domain for source commit `1800d4d6b2035c2069e089f7eac36acb876859f2`; homepage, login, opportunities, scholarships, practice, courses and calendar returned HTTP 200; protected pages resolved to login; private APIs returned HTTP 401 without a session.
- [ ] End-to-end sign-in, admin provisioning and production release checklist.

## Remaining external setup
- Supabase project and schema are created. Vercel has the public Supabase URL, publishable key and canonical site URL configured.
- In Supabase Auth URL Configuration, add the production and local callback URLs. Then sign in once and grant the owner admin role using the SQL in `docs/SETUP_AND_ADMIN.md`.
- Supabase Auth email delivery must be tested. The default sender may be rate-limited; production email volume may require SMTP configuration.
- Google and Facebook provider credentials must be added in Supabase Auth; the application buttons are implemented but cannot complete OAuth without client IDs/secrets.
- Do not reuse CampusPulse database credentials or keys.

## Release gate
The application is deployed to production, but it is not yet ready for student launch. Do not describe it as fully complete until real sign-in and email delivery are verified, the first admin is provisioned, role-specific workflows are tested, verified course and opportunity content is published, legal/privacy controls are approved, and security/accessibility/performance/recovery checks pass.


## Priority 0-5 implementation update (2026-12-13)

- Course delivery foundations now include ordered sections, published lesson metadata, secure free enrolment and account-scoped lesson completion. The current release supports external HTTPS lesson resources and text content; it does not host uploaded video files.
- Student analytics now summarize saved starter-mock attempts and topic-level accuracy. They are not exam-specific rank predictions.
- Editorial changes to courses, opportunities, exam events and scholarships are captured in an append-only audit table. Admin-only access is enforced with RLS.
- Notification preferences have a database schema. No email, push or WhatsApp delivery worker is active yet.
- Paid enrolment is intentionally not enabled. No payment provider account or webhook secret is configured, and paid courses continue to use their provider's external enrolment destination.
- Structured qualification, age and eligible-category fields now power opportunity and scholarship filters. Authenticated quiz submissions now have database-enforced per-user rate limits. The changes still require production build, mobile QA, authenticated end-to-end testing and review of Supabase advisors before release.


## Priority update (2026-12-14)

- [x] Private in-app notification inbox with per-user row-level security and read state.
- [x] Daily scheduled reminders for saved opportunity deadlines at 7, 3 and 1 day before closing; respects in-app and deadline reminder preferences.
- [ ] Email, push and WhatsApp delivery remain inactive and require provider configuration.
- [ ] End-to-end reminder verification requires a signed-in test account and a real saved opportunity with a verified official deadline.


## Production QA update (2026-12-14)

- [x] Canonical production deployment reached READY for commit `6d1c98884c0ab3668a67f51c7301846c45458ea8`.
- [x] Public routes `/`, `/login`, `/opportunities`, `/scholarships`, `/practice`, and `/courses` returned HTTP 200.
- [x] Unauthenticated private APIs `/api/quiz-attempts`, `/api/passport`, and `/api/progress` returned HTTP 401.
- [x] Supabase project reports ACTIVE_HEALTHY; security, performance and health advisor checks returned no warnings.
- [x] Scheduled daily expiry and deadline-notification cron jobs are active.
- [ ] Database currently has no registered users or verified opportunity/course content. Real-user flows and reminder delivery require owner registration and verified source data.


## Production verification update (2026-12-15)

- [x] Vercel production deployment for the previous release is READY; the canonical homepage responds successfully.
- [x] GitHub Actions frontend quality workflow passed for the previous production commit.
- [x] Both daily Supabase cron jobs are active: expiry at 00:15 UTC and deadline reminders at 00:30 UTC (06:00 IST).
- [x] Deadline reminder function executes successfully; it inserted 0 rows because there are no registered users or saved opportunity applications yet.
- [x] Supabase security, performance and health checks completed with no warning-or-critical findings.
- [x] Opportunity and scholarship catalogues now support a validated deadline date range.
- [x] Deadline-filter changes passed the frontend quality workflow.
- [x] Published-content withdrawal/archive controls and before/after audit details passed CI and were deployed to production commit `080c0969faf0130b8b96058aed1c52380fec7802`.
- [ ] Real-user authentication, first-owner admin provisioning, content verification and authenticated workflow tests remain blocked on owner setup and trusted source material.


## Latest production release (2026-12-15)

- [x] Production deployment READY for commit `080c0969faf0130b8b96058aed1c52380fec7802`.
- [x] GitHub Actions frontend quality workflow passed lint, TypeScript and production build.
- [x] Smoke-tested homepage, login, opportunities, scholarships, practice, courses, calendar, teachers, privacy and terms: HTTP 200.
- [x] Deadline-filter URLs for opportunities and scholarships returned HTTP 200.
- [x] Unauthenticated admin and notification inbox requests resolve to login.
- [x] Unauthenticated quiz, Passport and progress APIs return HTTP 401.
- [x] Supabase cron jobs are active; security/performance/health checks have no warning-or-critical findings.
- [ ] Owner registration, first-admin provisioning, email/OAuth setup, verified catalogue content and authenticated end-to-end testing remain release blockers.


## Latest verification (2026-12-20)

- [x] GitHub Actions run #395 (50591852505) passed: dependency audit, high-severity advisory gate, ESLint, TypeScript and production build.
- [x] Vercel production deployment dpl_6KeiDXdWseDk1RSAj4NuS7SotC8B is READY; canonical alias r-alpha-education.vercel.app is assigned, region bom1, source commit 1800d4d6b2035c2069e089f7eac36acb876859f2.
- [x] Published editorial correction forms, admin-only withdrawal/archive actions and immutable before/after audit history are present in the current application code.
- [x] Supabase migrations are applied through 20261220072000, including independent review, guarded deletion, draft-first publication, configurable mock scoring, private answer keys, database-level attempt rate limiting and secure CampusPulse identity backfill.
- [x] Supabase health advisor returned no findings. Security advisor returned one INFO-only finding for private.api_rate_limits (intentionally server-only). Performance advisor reports no remaining unindexed foreign keys; unused indexes remain informational because the database has no workload.
- [ ] Real sign-in and owner admin provisioning remain untested because auth.users currently contains 0 accounts.
- [ ] Verified editorial content remains absent: courses 0, opportunities 0, scholarships 0, exam_events 0. Do not seed fabricated listings.
- [ ] Google/Facebook OAuth credentials, production email delivery, hosted recordings/live classes, payments, external notifications, legal approval, backup/restore drills, monitoring and real-device accessibility QA remain outstanding. Independent editorial review is now implemented but still needs real-account E2E testing.


## Independent editorial review implementation (2026-12-20)

- [x] Added `editorial_review_requests` with a single pending request per record.
- [x] Draft submitters can request review; a different editor or administrator must approve or reject.
- [x] Approval and publication occur in one database transaction; rejected drafts remain unpublished.
- [x] Database triggers require all editorial records to be inserted as drafts and block direct draft-to-published updates unless an approved request exists and the approving user is the current reviewer.
- [x] Review RPCs use invoker permissions with narrow column grants and RLS; trigger helper is isolated in the private schema.
- [x] Migration files: `20261220120000_independent_editorial_review.sql`, `20261220121500_secure_independent_publication_gate.sql`, `20261220123000_index_editorial_review_foreign_keys.sql` `20261220124500_guarded_editorial_hard_delete.sql` and `20261220130000_enforce_draft_first_editorial_publication.sql`, `20261220133000_configurable_mock_test_scoring.sql`, `20261220140000_server_verified_mock_attempt_scoring.sql` and `20261220143000_rate_limit_direct_quiz_attempts.sql`.
- [ ] Exercise submit, self-review rejection, second-reviewer approval/rejection with real editor accounts after the owner creates and provisions accounts.
- [x] Guarded editorial hard deletion is implemented for terminal records, with admin-only authorization, dependent learner-data checks and immutable audit capture. Legal account-data retention and erasure schedule remains pending.


## Guarded deletion and final review hardening (2026-12-20)

- [x] Admin-only permanent deletion UI for withdrawn/expired opportunities and scholarships, withdrawn exam notices and archived courses.
- [x] Destructive confirmation requires the exact word `DELETE`.
- [x] Database RLS limits hard deletion to administrators; database triggers reject non-terminal records.
- [x] Database triggers prevent deleting opportunities with saved Passport applications or notifications and courses with enrolments, saved courses or sections/lessons.
- [x] Existing editorial audit triggers retain before/after delete records.
- [x] Added indexes for both editorial review foreign keys after the performance advisor identified missing coverage.
- [x] Draft-first insert enforcement prevents direct REST insertion of published/tentative records.
- [ ] Verify delete and two-person approval flows with real admin/editor accounts; the project currently has no registered users or content records.
- [x] Independent review and guarded deletion code is deployed to production in dpl_F7EinZB4fzuQCooGYke2sgfk2kuU.


## Production release verification (2026-12-20)

- [x] New production deployment dpl_6KeiDXdWseDk1RSAj4NuS7SotC8B is READY and the canonical domain alias is assigned.
- [x] Vercel production build compiled Next.js 16.5.1, passed TypeScript and generated all 30 static pages.
- [x] Production smoke checks: `/`, `/login`, `/opportunities`, `/scholarships`, `/practice`, `/courses`, `/calendar` returned HTTP 200. Opportunity and scholarship pages render all Indian state/UT suggestions.
- [x] `/admin`, `/dashboard` and `/notifications` resolved to the login page when unauthenticated; `/api/passport` returned 401.
- [x] No Vercel runtime error/fatal logs were returned in the first 15-minute post-deployment window after the latest deployment.
- [ ] Authenticated signup, password recovery, Google/Facebook OAuth, owner provisioning and role-specific workflows remain untested because there are 0 registered users.
- [ ] No course, opportunity, scholarship or exam records exist yet; verified editorial content must be added before student launch.


## Configurable mock-test engine (2026-12-20)

- [x] Section navigation for quantitative aptitude, reasoning, English and general awareness.
- [x] Configurable duration, marks per correct answer and negative marks per wrong answer.
- [x] Correct, incorrect and unanswered counts plus per-section scoring breakdown.
- [x] Fractional marks stored as numeric values; analytics uses correct/wrong counts rather than treating marks as accuracy.
- [x] Private answer-key tables and a database trigger recalculate scores on insert, so direct REST inserts cannot forge a result.
- [x] Database-level rate limiting applies even when a client attempts to bypass the API route.
- [ ] Add independently reviewed question banks and marking schemes for each named exam. The current 24-question set is original general practice, not an official exam paper.

 
## Configurable mock-test engine (2026-12-20)

- [x] Section navigation for quantitative aptitude, reasoning, English and general awareness.
- [x] Configurable duration, marks per correct answer and negative marks per wrong answer.
- [x] Correct, incorrect and unanswered counts plus per-section scoring breakdown.
- [x] Fractional marks stored as numeric values; analytics uses correct/wrong counts rather than treating marks as accuracy.
- [x] Private answer-key tables and a database trigger recalculate scores on insert, so direct REST inserts cannot forge a result.
- [x] Database-level rate limiting applies even when a client attempts to bypass the API route.
- [ ] Add independently reviewed question banks and marking schemes for each named exam. The current 24-question set is original general practice, not an official exam paper.


## CampusPulse attendance and lecture history integration (2026-12-20)

- [x] Added a read-only attendance mirror table in the dedicated R-Alpha Supabase project with student, teacher and admin row-level visibility.
- [x] Added a bearer-secret protected sync API that validates event payloads, resolves only verified matching emails and links teachers only when the R-Alpha account has the approved teacher role.
- [x] Added /attendance reporting with attendance percentage, present/late/absent counts, subject breakdown, lecture date/time, check-in time and student-wise teacher register.
- [x] Added dashboard entry and responsive styling.
- [x] Added CampusPulse outbox migration and Edge Function sender on branch feature/r-alpha-attendance-sync; sender exports attendance inserts and corrections without exposing the CampusPulse database.
- [x] Documented environment variables, secret handling and five-minute scheduled delivery.
- [x] CampusPulse PR #3 merged after CI; migrations 0030, 0031 and 0032 are applied to the separate CampusPulse Supabase project.
- [ ] Align the existing encrypted Vercel variable and both Vault secrets to the same 48-byte random value. No service-role key is stored in Vercel.
- [x] CampusPulse Edge Function is deployed (version 3) and the five-minute Supabase Cron schedule is active.
- [ ] Verify with real, verified student and teacher accounts on both platforms; current R-Alpha project has no registered users and no real attendance records.
- [ ] Test correction propagation, unmatched-email handling, duplicate delivery, late/absent/holiday semantics and student/teacher/admin row-level isolation before public launch.

**Important:** the two Supabase projects remain separate. No existing CampusPulse attendance data has been copied or fabricated. Until the three shared-secret values match and verified accounts/attendance records exist, the new R-Alpha page correctly shows an empty state.


### CampusPulse integration deployment verification

- [x] R-Alpha Supabase migration history includes `campuspulse_attendance_mirror` (20261220064916), `allow_late_attendance_without_checkin_time` (20261220065244) and `protect_campuspulse_attendance_from_stale_events` (20261220065254).
- [x] R-Alpha GitHub Actions run #431 (50593425131) passed dependency audit, high-severity advisory gate, lint, TypeScript and production build.
- [x] Production deployment `dpl_A7BUNY3kzCQr18Pp5X5mE7ok595k` is READY for commit `b342365a306b672a210f9321dcadfee34bf78102`; canonical alias `r-alpha-education.vercel.app` assigned.
- [x] Latest production smoke checks: `/attendance` and `/dashboard` resolve to sign-in for unauthenticated visitors; homepage returns HTTP 200; integration endpoint returns HTTP 405 for GET, as it accepts POST only.
- [x] Latest R-Alpha GitHub Actions run #456 passed dependency audit, high-severity advisory gate, lint, TypeScript and production build. Vercel build also compiled, type-checked and generated all 31 static pages successfully.
- [x] R-Alpha Supabase health advisor has no findings. Security advisor has only the existing INFO finding for private server-only rate-limit table. Performance advisor lists unused indexes while the content and attendance tables are still empty; indexes are retained.
- [ ] Replace the encrypted Vercel `CAMPUSPULSE_SYNC_SECRET` and both Vault entries with one identical 48-byte random value. Current R-Alpha and CampusPulse Vault fingerprints differ, so the sender must not be treated as active until all three match.


### CampusPulse sender deployment (2026-12-20)

- [x] CampusPulse PR #3 merged after CI run #217 passed type check, lint and production build.
- [x] CampusPulse Supabase migrations 0030 and 0031 applied to project oovnbdkkrvwwmviklkxe.
- [x] CampusPulse Edge Function `sync-r-alpha-attendance` deployed and ACTIVE (version 3; custom high-entropy Vault secret verification enabled).
- [x] R-Alpha sync route no longer requires a service-role key in Vercel. It calls a secret-checked Vault-backed RPC using the public publishable key; the database links only verified matching emails.
- [x] CampusPulse five-minute Cron job created and active; it skips sending until the shared Vault secret exists.
- [x] CampusPulse five-minute Cron job created and active; it skips delivery until its Vault secret exists.
- [ ] Replace Vercel production `CAMPUSPULSE_SYNC_SECRET` and both Supabase Vault entries with one identical 48-byte random value, then redeploy R-Alpha. Current Vault fingerprints differ.
- [ ] Verify end-to-end with real student and teacher accounts. CampusPulse currently has 0 attendance records and R-Alpha has 0 linked accounts, so no real lecture history is available to display yet.


### Final sync-worker verification

- [x] CampusPulse outbox service-role SELECT/UPDATE grants and service-role-only RLS policy applied after a live invocation exposed missing table privileges.
- [x] Edge Function invocation retested through pg_net after the grant: HTTP 200, `{ delivered: 0, pending: 0 }` with the current empty outbox.
- [x] R-Alpha migration `secure_campuspulse_sync_rpc` applied; the Vercel route now uses the public publishable key plus the Vault-checked RPC, not a service-role key.
- [x] CampusPulse cron job is active at every five minutes; no source attendance rows or pending outbox events exist yet.
- [ ] Synchronization remains blocked until Vercel `CAMPUSPULSE_SYNC_SECRET` and the two Vault secrets are overwritten with the same value. The current two Vault fingerprints differ.


### Cross-platform identity backfill

- [x] Added a private email-to-CampusPulse-ID mapping table; no email addresses are exposed through the public attendance table.
- [x] Added auth-user and teacher-role triggers to link historical CampusPulse records when a verified R-Alpha account is created, verified or approved later.
- [x] Reworked the secret-checked sync RPC to retain private identity mappings and link current records immediately when accounts already exist.
- [x] Teacher role removal clears the teacher-side link, preventing former teachers from retaining class-register access through the mirror.
- [ ] Verify the backfill with real verified student and teacher accounts after the shared secret values are aligned.


### Latest attendance feature validation

- [x] CampusPulse source schema fields were verified against the live project: session start, class/subject/section, teacher/student profile, status and check-in timestamp are all present.
- [x] CampusPulse Edge Function manual invocation returned HTTP 200 with an empty outbox after the service-role table grant was fixed.
- [x] CampusPulse outbox trigger and five-minute Cron job are active; no existing attendance records are present in CampusPulse yet.
- [x] R-Alpha production build is READY and `/attendance` is protected by authentication; unauthenticated requests resolve to sign-in.
- [ ] Real student/teacher account E2E and attendance display are pending because R-Alpha currently has 0 auth users and CampusPulse has 0 attendance records.


## Competitor-informed learning hub update (2026-12-20)

- [x] Reviewed publicly documented learning workflows from Physics Wallah, Unacademy, Vedantu and Khan Academy.
- [x] Reworked the Learning page into a connected student hub linking courses, study roadmap, practice, analytics, CampusPulse attendance, exam calendar, teachers, scholarships and opportunities.
- [x] Added an explicit study cycle: choose, schedule, learn, practice and improve.
- [x] Documented current implementation, gaps and phased competitor-informed roadmap in `docs/COMPETITOR_FEATURE_REVIEW.md`.
- [ ] P1 next: batch timetable, assignment queue, teacher-authored assignments and doubt workflow. These require schema, authorization and teacher/student end-to-end tests before release.
