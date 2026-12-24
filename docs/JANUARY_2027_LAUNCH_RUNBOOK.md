# January 2027 controlled-beta launch runbook

Updated: 24 December 2026

This runbook defines the release gates for R-Alpha Education. A checklist item is complete only when its acceptance evidence is recorded. Never publish unverified vacancies, exam dates, scholarship deadlines, teacher credentials or question-bank answers.

## Release target

Launch a small, free controlled beta in January 2027. Keep paid enrolment, advertiser billing and hosted live-video streaming disabled until their providers, policies and end-to-end tests are complete.

## Gate 1: production deployment

- [ ] Restore authorized Vercel access to the `r-alpha-education` project.
- [ ] Confirm the Vercel project is linked to `rayyan-anwar/r-alpha-education`, branch `main`, and the expected production domain.
- [ ] Verify production environment variable names and deployment scope without printing secret values.
- [ ] Confirm the production Supabase URL and publishable key point to project `sgpikbtpcbrdgfwscsxx`.
- [ ] Deploy the exact tested main commit and confirm Vercel reports READY.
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

## Gate 4: teaching and attendance workflows

- [ ] Approve and verify at least one real teacher profile.
- [ ] Create a test course, publish its curriculum and lessons through the editorial workflow.
- [ ] Complete a student journey: registration, enrolment, lesson progress, mock attempt, assignment submission and feedback.
- [ ] Complete a teacher journey: course workspace, attendance/lecture visibility, assignment grading and doubt reply.
- [ ] Create a real CampusPulse class and test student; record a real attendance event.
- [ ] Confirm CampusPulse outbox delivery, R-Alpha mirror insertion, identity linking and student/teacher report visibility.
- [ ] Confirm duplicate and stale events do not overwrite newer attendance.
- Evidence: redacted event IDs, report screenshots, sync logs and test-account results. Never include bearer secrets.

## Gate 5: operations, privacy and accessibility

- [ ] Verify automated backups and perform a restore drill in a non-production environment.
- [ ] Configure error monitoring and alerts for failed auth, API routes, cron jobs and attendance sync.
- [ ] Test Android, iOS and desktop layouts, keyboard navigation, reduced motion and screen-reader labels.
- [ ] Review privacy notice, terms, data retention/deletion, consent, content licences, accessibility and incident response with an appropriate reviewer.
- [ ] Verify contact/support route and a process for reporting incorrect exam or opportunity information.
- Evidence: restore record, monitoring test, device QA matrix and signed-off policy review.

## Explicitly deferred from the free controlled beta

- Paid enrolment and payment settlement.
- Advertiser billing and revenue settlement.
- Hosted live-video streaming (current live sessions use external HTTPS meeting links).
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
- Attendance reporting is advertised as live but a real event has not been traced end to end.

## Release record

Record the final commit SHA, Vercel deployment ID/status, Supabase migration version, security-advisor output, reviewer account, content verification dates, test-account matrix and known limitations here before launch.
