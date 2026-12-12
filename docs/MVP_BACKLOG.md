# MVP Backlog

## Phase 1: public foundation
- [x] Initialize Next.js + TypeScript frontend.
- [x] Responsive homepage and shared navigation.
- [x] Separate Learning, Exam Preparation, Opportunities and Scholarships pages.
- [x] Document product scope, verification and performance principles.
- [x] ESLint, TypeScript and production build checks in CI (rerun after latest changes).
- [x] Define R-Alpha design tokens, component rules and accessibility release checklist in `docs/DESIGN.md`.
- [ ] Keyboard, screen-reader and mobile browser QA.

## Phase 2: opportunity catalogue
- [x] Draft opportunity, source, eligibility and editorial-review data model in the initial Supabase migration.
- [ ] Apply migration to the dedicated Education Supabase project and verify RLS.
- [ ] Admin/editor CRUD with role-based access.
- [ ] Search and filters: qualification, age, state/location, category eligibility and deadline.
- [ ] Official source link, status and last-verified timestamp on every record.
- [ ] Expiry, duplicate detection and correction history.
- [x] Student opportunity passport interface: add, stage tracking, filter and remove.
- [x] Local browser persistence for passport and weekly study checklist (not account sync).
- [ ] Server-side persistence, student accounts and cross-device sync.
- [ ] Automated deadline reminders and verified opportunity change alerts.

## Phase 3: exam practice and planning
- [x] Seven-day study roadmap checklist with progress and local persistence.
- [x] Official exam source directory page with explicit no-unverified-dates rule.
- [x] Original mixed aptitude starter quiz with answer checking and explanations.
- [x] General topic checklist for syllabus planning (not an official exam-specific syllabus).
- [x] Draft exam notice/date data model with confirmed/tentative states and source metadata.
- [ ] Populate a verified exam calendar only from reviewed official notices.
- [ ] Exam taxonomy and exam-specific syllabus tracker.
- [ ] Larger topic-wise question bank with reviewed provenance.
- [ ] Timed mock test engine with sections and negative-marking configuration where applicable.
- [ ] Server-side results, explanations and progress tracking.
- [ ] Content licensing and provenance checks.

## Phase 4: accounts and learning
- [x] Draft student/teacher profile and teacher moderation data model.
- [ ] Student and teacher authentication.
- [ ] Student profile and preferences.
- [ ] Teacher onboarding, identity/moderation workflow and profiles.
- [ ] Course catalogue, recorded lessons and live class integration.
- [ ] Student enrollment and learning progress.

## Phase 5: administration and production readiness
- [x] Document protected role-grant model and initial RLS boundaries.
- [ ] Admin dashboard and editorial workflow.
- [ ] Privacy policy, terms, consent and data retention controls.
- [ ] Notifications with user controls.
- [ ] Rate limiting, audit logs, backups and monitoring.
- [ ] Security, accessibility, performance and recovery testing.
- [ ] Production deployment configuration and release checklist.

## Integration blockers
- Secure accounts, shared records and admin publishing require a dedicated R-Alpha Education database project and its deployment environment variables. The only currently connected Supabase project belongs to CampusPulse; it must not be reused.
- The migration is committed but not applied. Project creation requires confirmation of the organization; no database has been created or modified.
- Browser-local tools are prototypes for one device and are not secure account storage.

## Release gate
Do not call the platform production-ready until authentication, server-side persistence, authorization, editorial verification, monitoring, backups, security review and end-to-end tests are in place. Browser-local features are convenience tools only and must not be treated as secure account storage.
