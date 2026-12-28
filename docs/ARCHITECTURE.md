# R-Alpha Education Architecture

## Product architecture

R-Alpha uses proven learning-platform patterns without copying another platform's brand or implementation.

| Reference platform | Pattern adopted | R-Alpha implementation |
|---|---|---|
| Moodle | Modular course activities, teacher roles, course sections, lessons and a unified learning workspace | Course catalogue, teacher workspace, curriculum builder and coursework |
| Canvas LMS | Course-centred assignments, submissions, due dates and grading | Teacher-created assignments, student submissions, teacher feedback and scores |
| Google Classroom | Simple teacher-to-student workflow and low-friction assignment handoff | Shared assignment workspace and course-scoped submissions |
| Khan Academy | Practice-first learning and visible progress | Timed question banks, server-scored attempts, study roadmap and learner analytics |

These are product-design references, not claims of compatibility or affiliation.

## Application architecture

Keep the product as a modular monolith while the team and traffic are small. Next.js App Router owns the web experience and server actions/API routes. Supabase Postgres owns durable state, Auth owns identity, and row-level security is the final access-control boundary.

### Bounded modules

1. **Identity and access**: profiles, roles, teacher verification, student sessions and data rights.
2. **Course catalogue**: reviewed course listings, categories, instructor ownership and enrolment.
3. **Teaching and delivery**: sections, recorded/external/text lessons, lesson-view analytics, private teacher-student messages, live-session scheduling and assignments.
4. **Assessment**: question catalogue, question banks, private answer keys, timed attempts and server-side scoring.
5. **Career discovery**: verified opportunities, scholarships, exam events and official-source directory.
6. **Editorial trust**: draft-first workflow, independent review, publication, expiry and audit history.
7. **Partner and revenue**: partner question ingestion, advertiser enquiries, campaign records and event tracking.
8. **External integrations**: YouTube discovery and external Zoom/Google Meet session links. Native in-platform video conferencing is deferred.

### Data and trust boundaries

- Public pages read published records only.
- Student submissions are scoped to the authenticated student and active enrolment.
- Lesson-view analytics are recorded only for enrolled students viewing published lessons; the owning approved teacher can see those records.
- Private course messages are visible only to the enrolled student and the approved teacher who owns that course.
- Teachers can author content only for courses they own and only while their teacher profile is approved.
- Teacher-created lesson content remains unpublished until an editor/admin reviews it. A teacher cannot publish their own lesson through the teacher workspace.
- Question answer keys stay in private tables and scoring is recomputed by the database.
- Partner API keys are hashed, rate-limited and never returned after their one-time creation response.
- External questions require an accepted reuse licence and independent review. Links to third-party material do not imply permission to copy it.

### Deployment and operations

- One Next.js application on Vercel.
- One Supabase Postgres project with versioned SQL migrations and RLS.
- No Kubernetes, no microservices and no paid infrastructure dependency for the current MVP.
- Add queues or separate services only when measurable workload, reliability or isolation needs justify them.
- Every production change must pass lint, typecheck, build, database security/performance checks and a smoke test.

## Remaining integration requirements

Some integrations require credentials or an external organisation's approval and cannot be enabled by code alone:

- Google and Facebook OAuth: provider credentials and redirect URLs in Supabase Auth.
- YouTube API: a valid, restricted API key in Vercel and quota monitoring.
- Payments: selected gateway account, KYC/business onboarding and production keys.
- WhatsApp/email/push: provider account, templates/consent and delivery credentials.
- Live classrooms: selected video provider and access-control model.

## Reference documentation

- [Moodle features](https://docs.moodle.org/503/en/Features)
- [Canvas LMS](https://www.instructure.com/canvas)
- [Google Workspace Assignments](https://support.google.com/edu/assignments/answer/9069054)
- [Khan Academy](https://www.khanacademy.org/)


---

## Maintainability and module boundaries

**Architecture decision (2026-12-28):** Keep a modular monolith. The product has one Next.js application and one Supabase PostgreSQL project today. Domains have separate logical ownership; they are not separate physical databases yet.

### System boundary

```text
Browser / Mobile
       |
       v
Next.js App Router (app/)
  - pages and layouts
  - API route handlers
  - server actions
       |
       v
Domain application services (target: lib/modules/)
       |
       +------------------------+
       |                        |
       v                        v
Domain repositories       Provider adapters
       |                  - Supabase Auth / Storage / Realtime
       v                  - YouTube / OpenAlex / Open Library
Supabase PostgreSQL       - email / payment providers (when configured)
(logical domain ownership)
```

This is the target boundary. Existing routes and actions are migrated incrementally; this document does not claim that all current database calls have already been extracted.

### Domain ownership map

| Domain | Owns | Current route areas |
|---|---|---|
| Identity & access | Profiles, roles, sessions, role grants | `account`, `auth`, `login`, `settings` |
| Learning | Courses, sections, lessons, enrolments, saved courses, progress | `courses`, `learn`, `classroom`, `saved-courses`, `dashboard` |
| Assessment | Question banks, quizzes, attempts, scoring, assignments | `practice`, `exams`, `assignments`, related API routes |
| Coaching | Centres, owners, staff, batches, student-centre links, enquiries | `coaching`, `admin/coaching` |
| Payments & settlement | Payment intents, fees, refunds, invoices, payroll and settlements | `admin/payroll` and future payment routes |
| Library & discovery | Search orchestration, source metadata, resource links and attribution | `library`, `api/library-search`, `api/education-search`, `api/youtube-search` |
| Exams & opportunities | Official sources, notices, calendar, jobs, scholarships and verification | `calendar`, `exam-updates`, `opportunities`, `scholarships` |
| Communication | Messages, notifications, preferences and delivery status | `messages`, `notifications`, notice-alert APIs |
| Certificates | Issuance, verification and revocation | `certificates` |
| Editorial & governance | Drafts, independent review, audit history and moderation | `admin` |
| Partnerships | Partner onboarding, API credentials, content submissions and revenue reporting | `partners`, partner API routes |

A route may display another domain's data, but must use that domain's service contract rather than querying its tables directly.

### Target folder conventions

```text
app/
  <route>/page.tsx             # route composition and rendering
  <route>/actions.ts           # server-side mutations for that route
  api/<domain>/<operation>/route.ts

components/
  shared/                      # cross-domain UI
  navigation/
  ui/                           # reusable visual primitives

lib/
  modules/
    identity/
    learning/
    assessment/
    coaching/
    payments/
    library/
    opportunities/
    communication/
    certificates/
    editorial/
    partnerships/
  integrations/
    supabase/
    youtube/
    openalex/
    open-library/
    email/
    payments/
  shared/
    errors.ts
    result.ts
    permissions.ts
    validation.ts
  supabase/
    server.ts
    database.types.ts

supabase/
  migrations/                  # append-only SQL history
  seed/                        # safe non-production fixtures only

docs/
  ARCHITECTURE.md
  DEVELOPER_GUIDE.md
  decisions/
tests/
  unit/
  integration/
  security/
  e2e/
```

Do not move files only for cosmetic tidiness. Trace imports, route behavior, server/client boundaries, tests and migration impact first. New business logic should follow these boundaries; existing logic should be extracted one domain at a time.

### Layer responsibilities

- **Route layer:** URL parsing, cookies, redirects, HTTP status codes, input validation and response serialization. No SQL or large business workflows in page components.
- **Domain/application layer:** business rules, workflows, authorization decisions and domain validation. No React or page-module imports.
- **Repository layer:** queries, transactions and persistence mapping. Expose domain-shaped methods, not raw Supabase query builders.
- **Integration layer:** provider-specific APIs and normalized application types. Keep credentials server-side.
- **Shared layer:** only genuinely cross-domain primitives. Do not use it as a dumping ground.

### Database ownership

Keep one Supabase project for now. Assign each table one domain owner and document purpose, sensitive columns, retention, relationships and RLS rules. Avoid cross-domain writes; expose a narrow service contract or database function for workflows that truly span domains. A later database split requires a migration plan, identity mapping, backups, event/API contracts, consistency rules, observability and rollback.

### Security rules

- Server-side authentication and resource-level authorization are required. A hidden button or protected page is not authorization.
- RLS remains enabled for exposed tables; application checks do not replace database policies.
- Never expose service-role credentials to browser code.
- Validate untrusted input, rate-limit sensitive writes and avoid logging secrets or unnecessary personal data.
- Test both allowed and denied access for every sensitive workflow.
- Preserve minimal disclosure for public certificate verification.

### Release and change rules

1. Identify the domain owner and inspect existing route/action/API/migration dependencies.
2. Add regression tests before or alongside refactoring.
3. Make one domain-focused change per pull request where practical.
4. Add a new SQL migration; never edit an applied migration.
5. Run lint, typecheck, build and relevant tests.
6. Review RLS, grants and role-specific behavior for data changes.
7. Verify deployment and smoke-test affected routes before declaring production completion.

### Non-goals

No premature microservices, no separate database server per feature, no homepage redesign as part of backend refactoring, no fabricated production data and no automatic publication of unverified exam or opportunity information.

See the [Developer Guide](./DEVELOPER_GUIDE.md) for the day-to-day change workflow.
