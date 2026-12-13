# MVP Backlog

## Phase 1: public foundation
- [x] Initialize Next.js + TypeScript frontend.
- [x] Responsive homepage and shared navigation.
- [x] Separate Learning, Exam Preparation, Opportunities and Scholarships pages.
- [x] Product, verification, design and performance documentation.
- [x] ESLint, TypeScript, dependency audit and production build checks in CI (latest run passed).
- [x] R-Alpha design tokens, component rules and accessibility release checklist.
- [ ] Keyboard, screen-reader and mobile browser QA on physical devices.

## Phase 2: opportunity catalogue
- [x] Dedicated R-Alpha Education Supabase project created in Mumbai.
- [x] Apply initial schema, RLS policies and performance indexes.
- [x] Security advisor scan reports no security lints.
- [x] Basic editor workflow to create and publish manually verified opportunity drafts.
- [ ] Full editorial CRUD, expiry and correction history.
- [x] Basic opportunity title/location/status and scholarship title/location search filters.
- [ ] Advanced filters: qualification, age, state/location, category eligibility and deadline.
- [x] Official source URL, eligibility, publication/deadline fields, status and verification timestamp.
- [x] Scholarship scheme table, RLS and manual draft/publish workflow.
- [x] Public opportunity and scholarship pages read only published/tentative database records; official directories remain clearly labelled.
- [x] Opportunity Passport: local use for guests and account-backed cross-device sync for signed-in students.
- [x] Daily India-time automatic expiry for published opportunities and scholarships.
- [ ] Automated deadline reminders and verified opportunity change alerts.

## Phase 3: exam practice and planning
- [x] Seven-day study roadmap with browser-local guest progress and account-backed progress sync.
- [x] Official exam source directory page with explicit no-unverified-dates rule.
- [x] Original mixed aptitude starter quiz with answer checking and explanations.
- [x] General topic checklist for syllabus planning (not an official exam-specific syllabus).
- [x] Exam notice data model with confirmed/tentative/notice-only states and official source metadata.
- [x] Basic editor workflow to draft and publish manually verified exam notices.
- [x] Public calendar renders only published exam notices and their source links.
- [ ] Expand beyond the original 24-question mixed set into exam-specific topic banks with reviewed provenance.
- [x] Timed 15-minute, 24-question mixed starter mock with automatic timeout and answer explanations.\n- [ ] Full exam-specific timed mock engine with sections and negative-marking configuration where applicable.
- [x] Authenticated quiz attempts saved server-side with per-user RLS and recent history.\n- [ ] Detailed learning analytics and topic-level performance trends.
- [ ] Content licensing and provenance checks.

## Phase 4: accounts and learning
- [x] Course catalogue schema with RLS, editor draft/publish workflow and public search/filter page.\n- [x] Private saved-course list with per-user RLS and dashboard access.
- [x] Free/paid course labels, INR pricing metadata and optional approved teacher assignment.
- [x] Approved teacher workspace to submit course drafts for editorial review and track own listings.\n- [ ] Recorded lesson hosting, live class scheduling, enrollment tracking and payment processing.
- [x] Email magic-link authentication foundation using Supabase SSR.\n- [x] Google OAuth sign-in action and login option; provider credentials/configuration remain external.
- [x] Protected student dashboard, account profile and sign-out.
- [x] Student role assigned automatically at registration; role grants protected from client writes.
- [x] Teacher application form, admin-only transactional approval/rejection, automatic teacher role grant and public approved-teacher directory.
- [ ] Finish Auth redirect/email configuration, add Google OAuth credentials, and test real sign-in end to end.
- [x] Private saved-course list and student dashboard entry.\n- [ ] Course catalogue, recorded lessons, live class integration and enrollment.

## Phase 5: administration and production readiness
- [x] Editorial dashboard for opportunity and exam notice drafts.
- [x] Role-checked editorial writes and admin-only teacher moderation.
- [x] Document first-owner admin provisioning procedure.
- [ ] Add full editorial editing, audit history and multi-editor review controls.
- [x] Pre-launch privacy notice and terms pages added with explicit legal-review caveat.
- [x] Student self-service export/correction/deletion request submission and admin review queue.
- [ ] Final legal approval, consent flows and published retention/deletion schedule.
- [ ] Notifications with user controls.
- [ ] Rate limiting, audit logs, backups and monitoring.
- [ ] Security, accessibility, performance and recovery testing, including account isolation and data deletion.
- [x] Supabase security advisor: no warning or critical security findings at last scan.
- [x] Production deployment is READY on the canonical Vercel domain for source commit `d9d7e0092de420ed94d0bc6cb7cc13886c83e5ea`; homepage, login, practice and course pages returned HTTP 200, protected pages redirected to login, and private APIs returned HTTP 401 without a session.
- [ ] End-to-end sign-in, admin provisioning and production release checklist.

## Remaining external setup
- Supabase project and schema are created. Vercel has the public Supabase URL, publishable key and canonical site URL configured.
- In Supabase Auth URL Configuration, add the production and local callback URLs. Then sign in once and grant the owner admin role using the SQL in `docs/SETUP_AND_ADMIN.md`.
- Supabase Auth email delivery must be tested. The default sender may be rate-limited; production email volume may require SMTP configuration.
- Do not reuse CampusPulse database credentials or keys.

## Release gate
The app is not yet production-ready. Do not describe it as complete until real sign-in and email delivery are verified, the first admin is provisioned, full editorial controls are tested, legal/privacy controls are present, and security/accessibility/performance/recovery checks pass.
