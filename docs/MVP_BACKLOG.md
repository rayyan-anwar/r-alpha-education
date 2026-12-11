# MVP Backlog

## Phase 1: public foundation
- [x] Initialize Next.js + TypeScript frontend.
- [x] Responsive homepage and shared navigation.
- [x] Separate Learning, Exam Preparation, Opportunities and Scholarships pages.
- [x] Document product scope, verification and performance principles.
- [ ] Confirm lint, typecheck and production build in CI.
- [ ] Keyboard, screen-reader and mobile browser QA.

## Phase 2: opportunity catalogue
- [ ] Design opportunity, source, eligibility and editorial-review data models.
- [ ] Admin/editor CRUD with role-based access.
- [ ] Search and filters: qualification, age, state/location, category eligibility and deadline.
- [ ] Official source link, status and last-verified timestamp on every record.
- [ ] Expiry, duplicate detection and correction history.
- [ ] Student saved list and application tracker.

## Phase 3: exam practice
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

## Phase 5: production readiness
- [ ] Notifications and deadline reminders with user controls.
- [ ] Privacy policy, terms, consent and data retention controls.
- [ ] Rate limiting, audit logs, backups and monitoring.
- [ ] Security, accessibility, performance and recovery testing.
- [ ] Production deployment configuration and release checklist.

## Release gate
Do not call the platform production-ready until authentication, persistence, authorization, editorial verification, monitoring, backups, security review and end-to-end tests are in place.
