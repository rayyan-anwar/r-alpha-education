# R-Alpha Education: delivery and release status

Updated: 22 December 2026

This backlog reflects the current code, database and production boundaries. A feature is not marked end-to-end complete merely because its page or API exists.

## Implemented in the application

### Learning platform
- [x] Responsive Next.js PWA foundation, shared navigation, accessible motion and reduced-motion support.
- [x] Separate student, teacher, editor and admin workspaces with server-side role checks and Supabase RLS.
- [x] Course catalogue, approved teacher directory, course sections and text/recorded/external-resource lesson metadata.
- [x] Free course enrolment and per-lesson progress tracking.
- [x] Timed original starter mock, server-recomputed scoring, negative-mark configuration, attempt history and topic analytics.
- [x] Universal education catalogue with 709 hierarchy nodes, question-bank schema, private answer keys and independent review workflow.
- [x] Partner question-pack API: hashed per-provider keys, rate limits, provenance/licence fields, pending-review submissions and admin key management.
- [x] Teacher assignment publishing, student submission, teacher grading and feedback.
- [x] Live classroom scheduling with teacher-owned course checks, IST/UTC time selection, HTTPS meeting links and enrolled-student visibility.
- [x] Course doubt threads with student questions, teacher replies, status tracking and row-level access controls.
- [x] YouTube Data API search route and video preview component; SlideShare uses direct search links because its public API has been retired.
- [x] Opportunity Passport, study roadmap, saved courses, lesson progress and in-app notifications.
- [x] CampusPulse attendance mirror and protected sync endpoint.

### Discovery and editorial
- [x] Opportunity and scholarship pages with filters, official source links, draft/review/publish lifecycle and audit history.
- [x] Exam calendar with a curated UPSC 2027 snapshot and individually verified NTA/UPSC notices; tentative dates are labelled.
- [x] Official exam-source directories and notice-only tracking where dates are not confirmed.
- [x] Daily GitHub Actions source watcher for UPSC, NTA and SSC pages. It fingerprints changes and opens an editorial-review issue; it does not publish dates automatically.
- [x] Public /partners page for publisher question submissions and advertiser enquiries; admin campaign, partner-key and review controls; sponsored inventory and event tracking.
- [x] Privacy, terms, data-request and editorial audit foundations.

## Live data status: empty database

Last checked against Supabase project sgpikbtpcbrdgfwscsxx on 22 December 2026.

| Record type | Rows |
|---|---:|
| Registered users | 0 |
| Courses | 0 |
| Opportunities | 0 |
| Scholarships | 0 |
| Database exam notices | 0 |
| Published question banks | 0 |
| Published question items | 0 |
| Assignments / submissions | 0 / 0 |
| Live sessions / doubts | 0 / 0 |
| Partner API keys / submissions | 0 / 0 |
| Ad campaigns / advertiser inquiries | 0 / 0 |

The public exam calendar includes verified static UPSC/NTA snapshots; the database-backed editorial catalogue remains empty. The starter mock contains original practice questions, not official papers. No external question content has been copied without a licence.

## Remaining integration and release work

### Credentials and provider setup
- [ ] Configure Google and Facebook OAuth client IDs/secrets in Supabase Auth and test with real accounts. The application actions/buttons exist, but provider credentials are not configured.
- [ ] Verify the production YouTube API key against a live search request and confirm quota/restriction settings.
- [ ] Configure production email delivery/SMTP and test signup, password reset and magic links.
- [ ] Choose and configure a hosted live-video provider if embedded/live streaming is required. Current classroom schedules external HTTPS meeting links only.
- [ ] Configure a payment provider and signed webhook before enabling paid enrolment.
- [ ] Configure advertiser billing/settlement or an ad-network partner. Campaign/inquiry/event infrastructure is not a billing system.
- [ ] Configure email, push or WhatsApp delivery providers; in-app notifications are active.
- [ ] Run a real CampusPulse attendance event through the webhook and verify the mirrored student/teacher report.

### Content and partnerships
- [ ] Provision the first owner admin and at least one independent editor/reviewer.
- [ ] Publish licensed/original exam-specific question banks and validate answer keys before student release.
- [ ] Obtain partner agreements and issue partner API keys; no external partner has submitted a question pack yet.
- [ ] Populate reviewed courses, teacher profiles, opportunities and scholarships with real source-backed content.
- [ ] Add official-source calendar changes only after editorial review. The watcher raises alerts but does not scrape or auto-publish.
- [ ] Complete a real teacher/student course cycle: enrolment → lesson → assignment → submission → grading → live session → doubt reply.

### Production assurance
- [ ] Test Google/Facebook, email login, role isolation, teacher moderation and student workflows with separate accounts.
- [ ] Run browser/device QA on desktop, Android and iOS; verify keyboard and screen-reader flows.
- [ ] Perform backup/restore drills, incident monitoring and data-retention/deletion review.
- [ ] Obtain legal approval for privacy, terms, content licences, advertising disclosures and payment/refund policies.
- [ ] Verify the latest GitHub quality workflow and Vercel production deployment after each release.

## Launch decision

The codebase has a broad controlled-beta foundation, but it is **not yet a complete public commercial launch**. The current database has no registered users or published content, and provider credentials, payment/billing, real partner submissions, legal approval and authenticated end-to-end testing remain outstanding. Do not claim these external dependencies are complete until verified.
