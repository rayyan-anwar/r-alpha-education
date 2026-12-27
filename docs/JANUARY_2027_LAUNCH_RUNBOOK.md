# January 2027 controlled-beta launch runbook

Updated: 27 December 2026

This runbook defines the release gates for R-Alpha Education. A checklist item is complete only when its acceptance evidence is recorded. Never publish unverified vacancies, exam dates, scholarship deadlines, teacher credentials or question-bank answers.

## Release target

Launch a small, free controlled beta in January 2027. Keep paid enrolment, advertiser billing and hosted live-video streaming disabled until their providers, policies and end-to-end tests are complete.

## Gate 1: production deployment

- [x] Restore authorized Vercel access to the `r-alpha-education` project.
- [x] Confirm the Vercel project is linked to `rayyan-anwar/r-alpha-education`, branch `main`, and the expected production domain.
- [x] Verify production environment variable names and deployment scope without printing secret values. Supabase URL and publishable key are present; YouTube key entries are blank.
- [x] Confirm the production Supabase URL and publishable key point to project `sgpikbtpcbrdgfwscsxx`.
- [x] Deploy main commit `f870fe8469f305d713d667abc3b11e8d6c66ba4c`; Vercel deployment `dpl_GJpDWx9UFNyerX4bWnsxt4XwBz9A` reports READY. GitHub Frontend quality workflow run 1015 completed successfully.
- [ ] Smoke-test homepage, login, public calendar, opportunities, scholarships, practice, student workspace and teacher/editor/admin routes.
- Evidence: deployment URL, commit SHA, deployment status, smoke-test record.

## Gate 2: authentication and account security

- [ ] Confirm Site URL and callback allowlist for production and localhost.
- [ ] Configure Google OAuth credentials in Supabase Auth and test sign-in/callback/sign-out with a real test account.
- [ ] Configure Facebook OAuth only if it is part of the beta promise; otherwise hide/label it as unavailable.
- [ ] Configure a production SMTP sender and test signup confirmation, magic link and password reset.
- [ ] Enable Supabase leaked-password protection and verify the security advisor warning clears.
- [ ] Test role isolation with separate student, approved teacher, editor and admin accounts. Confirm users cannot grant themselves elevated roles.
- Evidence: test account matrix, callback results, mail delivery results, clean auth security check.

## Gate 3: editorial integrity and launch content

- [ ] Provision an independent editor/reviewer. The reviewer must not be the same account that created the draft being approved.
- [ ] Re-check every draft opportunity, scholarship and exam notice against the issuing authority's current notice.
- [ ] Verify eligibility, dates, location, fees, source URL, publication status and whether applications are still open.
- [ ] Publish only records that pass independent review. Withdraw expired or superseded notices.
- [ ] Verify the public pages show provenance and last-verified dates and that no draft appears publicly.
- [ ] Publish original or licensed exam-specific question banks only after a second-person answer-key review.
- [ ] Do not advertise comprehensive exam coverage while only the general starter mock is available.
- Evidence: reviewer identity, source URLs, review timestamps, published record IDs and question-bank QA.

## Gate 4: teaching and learner-support workflows

- [ ] Approve and verify at least one real teacher profile.
- [ ] Verify the separate Student / Teacher login and signup choices; confirm teacher signup creates an applicant only and does not grant a teacher role.
- [ ] Verify an unapproved applicant cannot access the teacher workspace or publish a public profile.
- [ ] After independent approval, verify the teacher can update their display name, tagline, biography, subjects, profile image and public YouTube/Instagram/LinkedIn/website/Telegram links.
- [ ] Verify profile links reject non-HTTPS URLs and social URLs from the wrong platform host.
- [ ] Verify the approved-teacher directory and individual profile page show only approved educators.
- [ ] Verify students can follow/unfollow approved teachers, cannot follow themselves or unapproved applicants, and cannot see another student's follower identity.
- [ ] Verify the course page and YouTube lesson promote the owning approved teacher only; verify the profile links open safely in a new tab.
- [ ] Create a test course, publish its curriculum and lessons through the editorial workflow.
- [ ] Complete a student journey: registration, enrolment, lesson progress, mock attempt, assignment submission and feedback.
- [ ] Complete a teacher journey: course workspace, lesson-view report, private student messages, assignment grading and doubt reply.
- [ ] Verify lesson-view analytics using a real enrolled student and confirm the owning teacher can see the correct lesson and learner only.
- [ ] Verify private student-teacher messaging in both directions, read receipts, and that unrelated accounts cannot read the conversation.
- [ ] Verify completed enrolments retain access to published course lessons and that lesson-view reports show only the learner and the owning approved teacher.
- [ ] Verify live-session scheduling accepts approved meeting providers and rejects arbitrary external domains.
- Evidence: course, assignment, grading and doubt-thread test-account results.

## Gate 5: operations, privacy and accessibility

- [ ] Verify automated backups and perform a restore drill in a non-production environment.
- [ ] Configure error monitoring and alerts for failed auth, API routes and cron jobs.
- [ ] Test Android, iOS and desktop layouts, keyboard navigation, reduced motion and screen-reader labels.
- [ ] Review privacy notice, terms, data retention/deletion, consent, content licences, accessibility and incident response with an appropriate reviewer.
- [ ] Verify contact/support route and a process for reporting incorrect exam or opportunity information.
- Evidence: restore record, monitoring test, device QA matrix and signed-off policy review.

## Explicitly deferred from the free controlled beta

- Paid enrolment and payment settlement.
- Advertiser billing and revenue settlement.
- Native in-platform live-video streaming (current live sessions use external Zoom/Google Meet HTTPS meeting links).
- Automated email, push and WhatsApp notifications beyond configured/tested channels.
- Partner question ingestion at scale until partner agreements and content licences are in place.

## Stop-ship conditions

Do not announce a public launch if any of these remain true:
- Production deployment is not confirmed on the intended domain and commit.
- Admin/editor role boundaries or RLS tests fail.
- Public pages expose draft or unverified records.
- Auth callbacks or password reset fail.
- Backups cannot be restored.
- Critical security findings remain unresolved.

## Release record (27 December 2026)

- Production commit deployed and READY: `f870fe8469f305d713d667abc3b11e8d6c66ba4c`.
- Vercel deployment: `dpl_GJpDWx9UFNyerX4bWnsxt4XwBz9A`; production alias `https://r-alpha-education.vercel.app`.
- GitHub Frontend quality workflow: run `52103612468`, conclusion `success`.
- Supabase latest migration: `20261227161713_add_coaching_foreign_key_indexes`.
- Security advisor: no exposed public-table RLS gaps; eight informational findings concern RLS-protected internal/private or collector tables; leaked-password protection remains disabled.
- Performance advisor: coaching foreign-key indexes added. Remaining warnings include policy overlap/init-plan findings; unused-index notices are expected while the database is mostly empty.
- Live database content snapshot: one Auth user, zero approved teachers, zero published courses/opportunities/scholarships/exam events/question banks/items and zero coaching centres. Do not advertise populated content or full exam coverage.
- Remaining evidence: full production route smoke test; independent editor and real student/teacher test accounts; OAuth/email delivery; reviewed content and question banks; backup restore; monitoring/accessibility/device QA; legal sign-off; payment and native video provider setup if included in the launch scope.

A READY deployment and passing frontend workflow do not replace the outstanding account, content, provider and operational acceptance tests.
