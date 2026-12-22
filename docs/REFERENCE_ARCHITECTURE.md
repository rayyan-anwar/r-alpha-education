# R-Alpha Education Reference Architecture

Version: 1.0
Updated: 22 December 2026

## 1. Architecture decision

R-Alpha uses a modular monolith with explicit domain boundaries, not microservices. The deployment remains Next.js 16 on Vercel with Supabase Auth, PostgreSQL, Row Level Security and Storage. This keeps the free/low-cost operating model viable while allowing domains to be separated later if traffic and team size justify it.

The architecture borrows proven patterns, not code, branding, content or screen designs:

- Moodle: stable core concepts with extension points, role-aware enrolment, course activities/resources and reusable question banks.
- Canvas LMS: course/module/assignment/quiz boundaries, submission lifecycle and external-tool integration points.
- Google Classroom: clear Course → Coursework → StudentSubmission relationships and teacher-owned classroom actions.
- Khan Academy: student dashboard, actionable learning queue and evidence-based skill mastery.
- Indian coaching products: batch-aware discovery, schedules, tests, practice and teacher-led support, without copying proprietary content or interfaces.

## 2. System context

Actors: Student, Teacher, Editor, Content Partner and Platform Admin.
Experience: Next.js web application and installable PWA.
Identity: Supabase Auth and protected role grants.
Application: server actions and route handlers.
Data: PostgreSQL with RLS, private schema for sensitive records, and Supabase Storage.
Adapters: YouTube, CampusPulse, official exam sources, question partners, hosted live-video provider, notification provider and payment/ad provider.

## 3. Domain modules and ownership

| Domain | Owns | Main integrations |
|---|---|---|
| Identity & access | Auth sessions, profile, role grants, consent | Supabase Auth, Google/Facebook OAuth |
| Institution & classroom | Institutions, cohorts/batches, courses, enrolments, timetable | CampusPulse attendance |
| Learning content | Course sections, lessons, media metadata, resource links | YouTube, licensed video/storage |
| Assessment | Catalog, question banks/items, answer keys, attempts, scoring | Official PYQs, teacher authors, partners |
| Coursework | Assignments, student submissions, grading, feedback | Notifications, course progress |
| Learner success | Study plan, progress, mastery, weak-topic insights | Assessment and lesson events |
| Opportunities | Jobs, scholarships, admissions, exam calendar, source verification | Official authority sources |
| Communications | In-app notifications, reminders, consent and preferences | Email/SMS/WhatsApp providers |
| Monetization | Ads, sponsored campaigns, partner plans, invoices and events | Ad networks and payment gateway |
| Governance | Editorial review, audit, retention, data rights, abuse controls | Admin operations |

Each domain owns its validation and persistence rules. A page must not write directly to another domain's private tables. Cross-domain work uses a server action/API adapter or a database RPC with explicit grants and RLS.

## 4. Layering

1. Experience layer: server-rendered route pages and small client components. Mobile-first, accessible and low-bandwidth.
2. Application layer: server actions and route handlers. Validate inputs, authenticate, authorize, rate-limit, call domain services and revalidate affected routes.
3. Domain layer: typed services and schemas for courses, coursework, assessment, opportunities, attendance, notifications and revenue. No UI dependencies.
4. Infrastructure layer: Supabase server client, repositories, storage and provider adapters. Secrets stay server-side.
5. Data layer: PostgreSQL with RLS on every exposed table; private answer keys and internal API credentials stay in the private schema.

## 5. Core entity relationships

- User has one profile and one or more explicitly granted roles.
- Teacher has an approved teacher profile; teacher owns courses by instructor assignment.
- Course has sections, lessons, enrolled students, assignments, live sessions, doubt threads and learning resources.
- Assignment belongs to one course and one teacher; student submission belongs to one assignment and one student; teacher grading is a separate authorized update.
- Assessment catalog is hierarchical: board/grade/stream/exam → subject → chapter → topic → skill. Banks and questions are reusable, provenance-aware assets.
- Attempt belongs to one student and one bank; correct answers remain private and scoring happens server-side.
- Opportunity/exam event references a source and retains verification and review history.
- Ad campaign is not publishable until editorial approval and required advertiser checks.

## 6. Authorization rules

- Never trust a client-supplied role, owner ID, score, answer key or publication state.
- Roles are granted only by trusted admin workflows. User-editable metadata is not an authorization source.
- Students can access their own private profile, progress, submissions and applications; course resources require preview or active enrolment.
- Teachers can manage only courses assigned to their authenticated user and only after approval.
- Teachers can read and grade submissions only for their own courses.
- Editors manage source-backed content through a draft → review → publish workflow; authors cannot approve their own material.
- Admin actions require server-side role checks plus RLS; service-role credentials are never sent to browsers.
- Every table in exposed schemas has RLS enabled. Private answer keys, partner key hashes and internal rate-limit records are not directly accessible through the public Data API.

## 7. Integration contracts

| Adapter | Contract and fallback |
|---|---|
| OAuth | Supabase Auth provider configuration; unavailable provider must show a clear disabled state rather than a broken button. |
| YouTube | Server-side Data API v3 search; no API key in browser; no-key fallback opens native YouTube search. |
| Slide/PDF resources | Link or embed only where provider permits; uploaded PDFs are stored with access controls and attribution. |
| CampusPulse | Signed webhook, idempotent event IDs, bounded payload, replay/stale-event protection. |
| Question partners | Per-partner hashed API keys, rate limits, provenance/licence fields and mandatory review before publication. |
| Exam calendar | Official source record, verified timestamp, confirmed/tentative status and editorial review. |
| Notifications | In-app inbox first; external delivery only with provider credentials and user consent. |
| Advertising | Clearly labeled sponsored inventory; impression/click events; no billing claims until payment/settlement integration is live. |

## 8. Assessment lifecycle

Author → validate provenance and answer key → independent review → publish → assemble test → start attempt → server-side score → feedback/analytics → mastery update.

Supported question types are governed by the actual scoring implementation. Descriptive/coding/practical questions must not be auto-marked until a validated rubric or sandboxed grader exists.

## 9. Reliability and operations

- Use one shared server-side Supabase client and typed database schema.
- Add request size limits, input validation, rate limits and idempotency to public endpoints.
- Add database indexes for foreign keys and common course/user/date filters.
- Keep provider timeouts bounded; external service failure must not break course or practice navigation.
- Track structured logs without storing passwords, OAuth tokens, answer keys or unnecessary student PII.
- CI must run lint, typecheck and production build. Deployment is complete only after Vercel READY and route smoke tests.
- Maintain database backup/restore and data retention procedures before large-scale launch.

## 10. Delivery sequence

1. Stabilize auth, role provisioning, course ownership and production route smoke tests.
2. Complete coursework (assignment → submission → grading) and student learning queue.
3. Complete question authoring/import, provenance review, and publish real licensed/original content.
4. Connect official-source calendar refresh and notifications.
5. Complete YouTube/resource provider verification and CampusPulse end-to-end test.
6. Course live-session scheduling and teacher/student doubt support are implemented with external meeting URLs. Select a hosted video provider only when volume and budget justify it; do not build custom video infrastructure prematurely.
7. Add payment gateway, sponsor invoicing and compliant ad settlement.
8. Add mastery analytics after sufficient valid attempts exist.

## 11. Reference documentation

- Moodle architecture: https://docs.moodle.org/dev/Moodle_architecture
- Moodle question bank: https://docs.moodle.org/501/en/Question_Bank
- Canvas course API: https://www.canvas.instructure.com/doc/api/courses.html
- Canvas assignment/quiz permissions: https://developerdocs.instructure.com/services/canvas/permissions/details/file.permissions_manage_assignments_and_quizzes
- Google Classroom API resources: https://developers.google.com/workspace/classroom/guides/key-concepts/api-structure
- Google Classroom coursework integration: https://developers.google.com/workspace/classroom/guides/coursework-integration
- Khan Academy mastery: https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery
