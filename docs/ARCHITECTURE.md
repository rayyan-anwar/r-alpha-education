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
