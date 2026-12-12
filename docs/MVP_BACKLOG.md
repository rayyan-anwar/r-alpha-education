# MVP Backlog

## Phase 1: public foundation
- [x] Initialize Next.js + TypeScript frontend.
- [x] Responsive homepage and shared navigation.
- [x] Separate Learning, Exam Preparation, Opportunities and Scholarships pages.
- [x] Document product scope, verification and performance principles.
- [x] ESLint, TypeScript and production build checks in CI (latest previously verified run passed).
- [ ] Keyboard, screen-reader and mobile browser QA.

## Phase 2: opportunity catalogue
- [ ] Design opportunity, source, eligibility and editorial-review data models.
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
- [ ] Verified exam calendar with source notice, confirmed/tentative state and last-checked timestamp.
- [ ] Exam taxonomy and syllabus tracker.
- [ ] Daily quiz and topic-wise question bank.
- [ ] Mock test engine with timed sections.
- [ ] Results, explanations and progress tracking.
- [ ] Content licensing and provenance checks.

## Phase 4: accounts and learning
- [ ] Student and teacher authentication.
- [ ] Student profile and preferences.
- [ ] Teacher onboarding, identity/moderation workflow and profiles.
- [ ] Course catalogue, recorded lessons and live class integration.
- [ ] Student enrollment and learning progress.

## Phase 5: administration and production readiness
- [ ] Admin dashboard and editorial workflow.
- [ ] Privacy policy, terms, consent and data retention controls.
- [ ] Notifications with user controls.
- [ ] Rate limiting, audit logs, backups and monitoring.
- [ ] Security, accessibility, performance and recovery testing.
- [ ] Production deployment configuration and release checklist.

## Release gate
Do not call the platform production-ready until authentication, server-side persistence, authorization, editorial verification, monitoring, backups, security review and end-to-end tests are in place. Browser-local features are convenience tools only and must not be treated as secure account storage.
