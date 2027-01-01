# January 2027 official v1.0.0 launch runbook

Updated: 28 December 2026

This runbook defines the release gates for R-Alpha Education. A checklist item is complete only when its acceptance evidence is recorded. Never publish unverified vacancies, exam dates, scholarship deadlines, teacher credentials or question-bank answers.

## Release target

Release official v1.0.0 in January 2027 with a carefully limited initial feature scope. Keep paid enrolment, advertiser billing and hosted live-video streaming disabled until their providers, policies and end-to-end tests are complete.

## Gate 1: production deployment

- [x] Confirm the Supabase project is reachable and its project ID is `sgpikbtpcbrdgfwscsxx`.
- [ ] Reconfirm Vercel project access, GitHub `main` linkage, production environment scope and current deployment. The 28 December audit returned HTTP 403 Not Authorized, so the latest deployment and alias cannot currently be independently verified.
- [ ] Verify current production environment variable names and deployment scope without printing secret values. Earlier inspection found Supabase URL/publishable key present and YouTube key entries blank; recheck after Vercel access is restored.
- [ ] Deploy and verify the current `main` commit after access/quota permit. The previously READY deployment refers to an older commit and is not proof that current `main` is live.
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

## Explicitly deferred from the first official v1.0.0 release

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

## Historical release record (27 December 2026)

- Production commit deployed and READY: `f870fe8469f305d713d667abc3b11e8d6c66ba4c`.
- Vercel deployment: `dpl_GJpDWx9UFNyerX4bWnsxt4XwBz9A`; production alias `https://r-alpha-education.vercel.app`.
- GitHub Frontend quality workflow: run `52103612468`, conclusion `success`.
- Supabase latest migration: `20261227161713_add_coaching_foreign_key_indexes`.
- Security advisor: no exposed public-table RLS gaps; eight informational findings concern RLS-protected internal/private or collector tables; leaked-password protection remains disabled.
- Performance advisor: coaching foreign-key indexes added. Remaining warnings include policy overlap/init-plan findings; unused-index notices are expected while the database is mostly empty.
- Live database content snapshot: one Auth user, zero approved teachers, zero published courses/opportunities/scholarships/exam events/question banks/items and zero coaching centres. Do not advertise populated content or full exam coverage.
- Remaining evidence: full production route smoke test; independent editor and real student/teacher test accounts; OAuth/email delivery; reviewed content and question banks; backup restore; monitoring/accessibility/device QA; legal sign-off; payment and native video provider setup if included in the launch scope.

A READY deployment and passing frontend workflow do not replace the outstanding account, content, provider and operational acceptance tests.


## Audit update (28 December 2026)

This update supersedes older assumptions where the current live project was rechecked.

### Verified current state

- Architecture and contributor documentation merged to main in commit `bb12a2722d1a08c1ee4c00dad7ce055924a49ed2`; validation workflow #1046 passed.
- Main-branch validation workflow #1047 is still running at the time of this audit; do not treat it as passed until the final result is successful.
- Supabase project is reachable and has 122 recorded migrations. Latest migration: `20261227161713_add_coaching_foreign_key_indexes`.
- Current live data snapshot: 1 profile, 2 role-grant rows, 0 teacher profiles, 0 courses, 0 published opportunities, 0 published scholarships, 0 published exam events, 0 published question banks and 0 coaching centres.
- Security advisor: no exposed public-table access gap was reported. Eight RLS-without-policy informational findings concern private/internal tables and collector tables; leaked-password protection is still disabled.
- Performance advisor: three coaching RLS init-plan warnings and eleven multiple-permissive-policy warnings remain. 103 unused-index notices are informational and should be reassessed after real workload exists, not blindly removed.
- Exam collector scheduled run #9 passed syntax and unit tests, but live collection was skipped because GitHub Actions secrets `SUPABASE_URL` and/or `SUPABASE_SERVICE_ROLE_KEY` are not configured. This is not evidence that live notice ingestion works.
- Vercel deployment and runtime inspection returned 403 Not Authorized during this audit. The latest production deployment/alias cannot be independently verified from the available Vercel connection. Do not claim the newest main commit is live.
- Google/Facebook OAuth, production SMTP, leaked-password protection, independent editor, approved teacher, reviewed content, backup restore, monitoring, device/accessibility QA and legal sign-off remain launch gates unless separately evidenced.

### Launch decision

**Status: NOT READY to announce v1.0.0 yet.** The code foundation is substantial, but the live content catalogue is empty and essential real-account, provider, backup, production smoke-test and legal checks are outstanding.

A realistic planning window is **20–31 January 2027**, conditional on the owner/provider/editorial/QA gates being completed during the first half of January. This is a planning estimate, not a guaranteed release date. If a stop-ship gate remains open, move the release rather than publish an unsafe or empty product.

### Do not block v1.0.0 on deferred commercial features

The first official release may launch with free learning/discovery workflows only. Payments, paid enrolment, advertiser billing, revenue settlement and native video streaming remain disabled and must not be represented as available until independently integrated and tested.


## Verification correction (28 December 2026)

The historical deployment record above is retained for audit history only. During the 28 December review, Vercel deployment/runtime inspection returned `403 Not Authorized`, and the deployment quota had previously returned `402 payment_required`. Therefore the current `main` deployment cannot be confirmed from the available integration. Do not treat the historical READY deployment as evidence that the current `main` commit is live.

The official-source watcher completed successfully on 28 December (run `52290323772`). Its recorded NTA and UPSC pages returned HTTP 200. This confirms fetch availability only, not editorial review of changed content or SSC calendar availability. Keep the official-source issue open until an editor verifies the original notices and SSC source.


## Follow-up verification (28 December 2026, 12:24 UTC)

- Runbook commit `a7383575347f3fb60d405dd959bf76390bc94b18` passed Frontend quality workflow run `52294010507`: official watcher syntax, Python collector syntax/tests, dependency audit gate, lint, type-check and production build all passed.
- Repository branch inventory: 49 branches total (48 non-main). No open pull requests existed at the time of inspection. The reviewed feature branches are divergent and materially behind `main`; the largest inspected gaps were approximately 500 commits. No mass merge was attempted because the diffs overlap current pages, styles and database migrations and could revert newer code or duplicate schema changes. Branch-by-branch integration requires rebasing/cherry-picking and CI review, not direct merge.
- Current main commit at this verification: `a7383575347f3fb60d405dd959bf76390bc94b18`.
- Passing CI validates code quality only. It does not resolve production deployment access, live collector secrets, real account onboarding, content review, backups, accessibility or legal approval.


## Latest repository verification (28 December 2026, 12:56 UTC)

- Current `main` commit: `417f981a16911ea4016aa463c234c59acea19373`.
- Frontend quality workflow run `52296951528` completed successfully. The validation job passed official-source watcher syntax, collector syntax and tests, dependency audit gate, lint, TypeScript and production build.
- The latest repository inventory contains 49 branches including `main`, with zero open pull requests. The remaining branch candidates are substantially behind and divergent; targeted comparisons confirmed the SSC source URL correction, student-dashboard CSS scope, and teacher-application submission hardening are already represented on `main`. Do not mass-merge stale branches.
- Supabase security advisors were refreshed at 12:56 UTC: eight RLS-without-policy informational findings remain (six private/internal tables and two collector tables), and leaked-password protection remains disabled. Performance advisors still report three coaching RLS init-plan warnings, eleven multiple-permissive-policy warnings and 103 unused-index notices. Keep private answer-key/rate-limit isolation; do not add permissive policies or drop unused indexes without access-model and workload tests.
- The current official-source issue remains open: the latest recorded fetch failures include UPSC HTTP 403 and SSC fetch failure. The earlier successful watcher snapshot is not proof that every source is currently healthy or that notices have passed editorial review.
- Production deployment remains unverified because Vercel inspection returned 403 Not Authorized; an earlier deployment attempt also hit the free daily quota (402). No production deploy or environment changes are claimed.
- The successful CI run validates the repository build only. Auth/provider setup, editor and teacher onboarding, real reviewed launch content, live collector credentials, backup restore, E2E/accessibility/legal checks and current production smoke tests remain release gates.

## Verified release checkpoint (28 December 2026, 17:20 UTC)

This checkpoint supersedes earlier deployment-unavailable notes above. Historical audit entries are retained for traceability.

### Current production and code evidence

- Current main commit: `bd0f4a3e4c55c0dfe906362d9abd9ae2fffb98d0` (`Fix trusted search host normalization`).
- Frontend quality workflow run `52344528615` completed successfully: lint, TypeScript and production build passed.
- Vercel production deployment `dpl_931bBJrTTV42ThssX6SrkPQHsQAf` is READY on the current main commit.
- Canonical alias `https://r-alpha-education.vercel.app` points to that deployment.
- Vercel Web Analytics is enabled. In-app admin overview links to the Vercel analytics console; traffic charts are not embedded in the app.
- Public HTTP smoke tests could not be completed from this execution environment because the public Vercel hostname was inaccessible to the browser tool. Verify routes and interactions from a normal browser/device before launch.
- Runtime-log query was unavailable for the requested time range on the Hobby retention window; do not interpret this as zero errors.

### Additional engineering changes deployed

- Digital Library no longer displays the NDLI provider label in the library landing page or collection directory. Directory shortcuts now open the original repositories directly instead of Google search result pages. Attribution and item-level rights checks remain required.
- Admin Command Centre is linked from the admin dashboard and exposes content, collector health and aggregate activity metrics.
- Migration `20261228165838_admin_read_collector_runs` grants authenticated SELECT only under the admin role policy for collector runs.
- Migration `20261228165936_secure_admin_overview_aggregate_metrics` exposes aggregate counts only through an admin-authorized RPC. The admin account returned aggregate metrics in a role-scoped test; anonymous execution was denied.
- Latest database migration history includes both migrations above.

### Current database snapshot

- 1 Auth account; 2 role assignments.
- 1 pending teacher application; 0 approved teachers.
- 1 pending editorial review.
- 1,847 active collected notices and 4,374 collector runs.
- 0 published courses, exam events, opportunities, scholarships or question banks.
- 0 coaching centres.
- 0 recorded lesson views, quiz attempts and course enrolments at the time of the latest aggregate test.

Collected notices are not equivalent to editorially verified and published catalogue records. The public calendar/opportunity catalogue must not be represented as fully populated.

### Verified configuration gaps and stop-ship items

- Vercel environment metadata shows `YOUTUBE_API_KEY` entries are blank. YouTube API-powered discovery cannot be certified until the owner adds a valid key; keep a clear fallback to direct YouTube search.
- Supabase leaked-password protection remains disabled. Enable it in Supabase Auth settings and re-run the security advisor.
- Google/Facebook OAuth credentials and production SMTP delivery have not been demonstrated by real-account tests.
- The GitHub Actions collector requires repository secrets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`; no secret values were read or changed. The separate database collector has continued recording runs, but that does not prove the GitHub Actions collector can ingest live sources.
- Official-source issue #17 remains open for UPSC/SSC fetch failures. An HTTP response alone is not editorial approval; dates and vacancies must be independently checked against issuing-authority notices.
- Independent editor onboarding, real student/teacher/coaching-owner/staff test accounts, teacher credential verification, authentic launch content, full learner/teacher/owner E2E, backup restore, device/accessibility QA, and legal/privacy/content-rights review remain open.
- Security advisor still reports leaked-password protection disabled. Performance advisor reports 3 coaching RLS init-plan warnings and 11 multiple-permissive-policy warnings. Policy definitions must be tested before any rewrite; do not weaken role boundaries to silence linter warnings.
- Paid enrolment, payment settlement, teacher disbursements and native hosted video remain intentionally deferred from the free-first v1.0.0 scope.

### Release decision

**NOT READY for official v1.0.0 announcement.** Production deployment and code quality are now confirmed, but content, account/provider setup, backup recovery, end-to-end operational acceptance, public-browser QA and legal review remain incomplete. Move the launch date if any stop-ship gate is still open.

### Source registry and migration parity follow-up (28 December 2026)

- Corrected the UPSC source registry URL to `https://www.upsc.gov.in/examination-calendar/`, confirmed against the current official UPSC Examination Calendar page. The config file and Supabase registry row now use this route.
- The SSC source registry remains `https://ssc.gov.in/for-candidates/examination-calendar`, matching the official SSC calendar page.
- The UPSC source URL update is recorded in Supabase migration `20261228172215_update_upsc_official_calendar_url`.
- Reconciled the migration filename for `coaching_staff_self_login_access` with the already-applied remote version `20261227075727`. No migration was re-run and no data was changed by this filename correction.
- Rechecked migration history: 126 local migration filenames and 126 remote migration versions; zero local-only and zero remote-only versions.
- The source watcher issue remains open. Browser-search access to the official UPSC/SSC pages does not prove GitHub Actions fetch access, and neither fetch success nor calendar text changes authorize automatic publication. Continue human editorial review.


## Current execution checkpoint (1 January 2027)

This checkpoint supersedes earlier deployment-unavailable notes for the current state.

### Verified engineering and production state
- GitHub `main` is at `4c1a8868affc03435f4b1491926d662890621b9a`. This latest commit was generated by the official-source watcher and only refreshes `docs/official-source-snapshots.json`; the preceding application commit is `c4816453afb405d7b9c2b06d936026ba4d1d4778`.
- Vercel production deployment `dpl_13mNd3hAtSoAY4FDx3SXvwymZA6X` is READY on `c4816453afb405d7b9c2b06d936026ba4d1d4778`. The `/tools` route and homepage were HTTP 200 in the last smoke check. The data-only watcher commit has not yet been deployed.
- Frontend quality run `53014202207` passed collector tests, dependency audit, lint, TypeScript and production build; the audit reported zero vulnerabilities.
- The 1 January official-source watcher job completed successfully as a workflow, but its own log reports an SSC calendar fetch failure. NTA and UPSC checks succeeded. The workflow success state must not be interpreted as all sources being reachable.
- The GitHub Actions Exam Intelligence Collector run passed syntax and unit tests, but its database ingestion step was skipped because repository secrets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are not configured. Do not call this a live collector run.
- Supabase advisors rechecked on 1 January: leaked-password protection remains disabled; seven RLS-enabled/no-policy informational findings remain, including private/internal tables; eleven multiple-permissive-policy warnings and 103 unused-index notices remain. Preserve private answer-key and rate-limit isolation. Do not bulk-edit policies or indexes without role-based authorization tests.

### Current owner/provider gates
- Vercel `YOUTUBE_API_KEY` entries are blank. Upstash Redis credentials are not configured, so the optional Redis cache is inactive.
- Google/Facebook OAuth and production SMTP have not been validated with real test accounts.
- GitHub Actions database-collector secrets must be added through repository Settings > Secrets and variables > Actions. Never commit or paste service-role credentials into source code or chat.
- Enable leaked-password protection in Supabase Auth, subject to the project's available plan/configuration.
- Independent editor/reviewer, verified teacher, authentic reviewed launch content, separate student/teacher/coaching-owner/staff test accounts, complete workflow tests, backup restore drill, device/accessibility QA and legal/privacy/content-rights sign-off remain outstanding.
- Official-source issue #17 remains open because the automated SSC calendar fetch still fails. The official SSC calendar is publicly discoverable, but web visibility is not proof that the scheduled GitHub runner can fetch it. Keep editorial review and human confirmation mandatory.
- Paid enrolment, payment settlement, teacher disbursements and native hosted video remain disabled/deferred.

**Release decision: NOT READY for official v1.0.0 announcement.** Keep the January target conditional and move the release if any stop-ship gate remains open.
