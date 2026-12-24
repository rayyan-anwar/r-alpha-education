# R-Alpha Education

**Learn. Prepare. Apply. Grow.**

R-Alpha Education is a free-first student learning and career information platform for India.

## Product principles
- Core discovery and essential student information remain free.
- Optional paid tutoring or advanced practice must add value, not hide the basics.
- Every published opportunity must link to an official source and show eligibility, dates, status and a verification timestamp.
- Never invent vacancies, deadlines, eligibility rules, salaries or exam notices.
- Teachers and course providers require review before public listing.
- Build for low-bandwidth access, mobile usability and accessibility.

## Current implementation

### Public experience
- Responsive editorial-style homepage and shared navigation.
- Learning, Exam Preparation, Practice, Course Catalogue, Verified Teachers, Official Exam Calendar, Opportunities and Scholarships pages.
- Official source directories for UPSC, SSC, Railway Recruitment Boards, IBPS, Employment News, National Career Service, National Scholarship Portal and Apprenticeship India.
- Public opportunity and scholarship listings read only manually reviewed, published database records, with filters for qualification, age range, location, eligible categories and deadline date range. Indian state/UT suggestions are available while multi-state free text remains supported.
- Public exam calendar reads published notices only and distinguishes confirmed, tentative and notice-only dates.
- Empty states explicitly say when no verified records are available.

### Student experience
- Email/password signup and login, password-free email magic links, and Google/Facebook OAuth actions using Supabase SSR. Google and Facebook require provider credentials in Supabase Auth before they can be used.
- Protected student dashboard, private profile editing and sign-out.
- Student role is assigned automatically on registration. Elevated roles cannot be granted from the browser.
- Opportunity Passport saves to the student's account and syncs across devices when signed in; guests use browser-local storage. Authenticated Passport, study-progress and quiz-write APIs have per-user database-enforced rate limits.
- Seven-day Study Roadmap syncs to the account when signed in; guests use browser-local storage.
- Teacher application form with admin-only transactional moderation, teacher role grant and a public directory of approved teacher profiles.
- Course catalogue with editor-reviewed drafts, optional approved instructor assignment and public publishing.
- Approved teachers can create course sections and draft text, recorded-video or external-resource lessons. Lesson drafts remain private until editorial publication.
- Course assignments support due dates, student submissions, teacher grading and feedback. Database policies enforce course ownership, active enrolment and approved-teacher status.
- Live classroom scheduling supports course-owned sessions with HTTPS meeting links, IST/UTC scheduling, student visibility and approved-teacher controls.
- Course doubt threads support student questions, teacher replies and status tracking with course-scoped row-level security.
- Learning search provides YouTube video discovery and SlideShare deck search links. SlideShare search is provided as an outbound website search rather than a server-side API integration.
- YouTube topic discovery supports searchable video previews when a valid server-side API key is configured.

### Editorial experience
- Role-checked admin/editor dashboard.
- Create and edit opportunity, scholarship, exam notice and course drafts with field validation and role checks.
- Draft-first publication with independent approval by a second editor or administrator; database triggers prevent direct insertion or publication that bypasses review. Admin-only withdrawal/archive controls and guarded permanent deletion remain audited.
- Append-only editorial audit history with before/after record inspection.
- Admin-only teacher application approval/rejection.
- Initial RLS-protected database schema, indexes and private authorization helpers.

### Important scope limits
- The database includes 22 official/discovery source records, 35 draft exam milestones, 4 draft recruitment listings and 6 draft scholarship listings. These records are not visible to students until an authorized editor verifies and publishes them. No listing should be treated as open or currently accepting applications solely because it exists in the database.
- Practice contains an original 24-question, section-based timed starter mock with configurable negative-marking support and server-recomputed scores. It is not an official exam paper or a complete exam-specific syllabus; reviewed exam question banks are still needed.
- The universal question catalogue supports reviewed question banks, private answer keys, timed attempts, partner question-pack ingestion and independent publication review. The live catalogue still needs licensed/reviewed question content before it can offer comprehensive exam-specific coverage.
- The official calendar snapshot uses the published UPSC Annual Calendar 2027 and individually verified NTA/UPSC notices. A daily GitHub Actions watcher fingerprints official source pages and opens an editorial-review issue when sources change or become unavailable; it does not auto-publish dates.
- The editorial dashboard supports draft editing, publishing, automatic expiry, admin-only correction of published records, withdrawal/archive and before/after audit inspection. Guarded admin-only permanent deletion is available for withdrawn/expired or archived editorial records. Database triggers prevent deletion when learner Passport, notification, enrolment, saved-course or lesson records depend on the item; deletion is audited. User-account retention and erasure still require the approved legal schedule.
- Email/password, magic-link and social sign-in require production end-to-end tests. Configure Supabase Auth redirect URLs, production email delivery, and Google/Facebook provider credentials before enabling those providers. The owner/admin account has been provisioned through the controlled owner bootstrap procedure. Keep elevated role grants restricted to trusted maintainers; never promote an arbitrary registrant.
- Google Programmable Search Engine or Vertex AI Search can power trusted-source search when its server-side credentials are configured. The API intentionally reports `configured: false` when those credentials are absent; it must not imply that Google search is active in that state.
- This remains a controlled beta rather than a fully launch-ready commercial LMS. Course live-session scheduling is implemented, but hosted live-video infrastructure is not. Google/Facebook OAuth, production email/push/WhatsApp delivery, payment processing, advertiser billing, legal approval, backup/restore drills, monitoring and authenticated end-to-end QA require provider setup and real account tests.

## Stack and performance
- Next.js App Router, TypeScript and React.
- Supabase Postgres, Auth and row-level security.
- CSS-first styling, responsive system fonts, accessible motion with reduced-motion support, no UI framework and no remote font dependency.
- Server-rendered public pages, lightweight client-side workspaces and baseline security response headers.

## Local development
- Node.js 22.x.
- Copy `.env.example` to `.env.local` and provide the R-Alpha Education Supabase project URL and publishable key.
- Run `npm install`, then `npm run dev`.
- Quality commands: `npm run lint`, `npm run typecheck`, `npm run build`.

## Documentation
- [Learning Platform Architecture](docs/ARCHITECTURE.md)
- [Product Direction](docs/PRODUCT_DIRECTION.md)
- [Product Specification](docs/PRODUCT_SPEC.md)
- [Design System](docs/DESIGN.md)
- [Design and Performance](docs/DESIGN_AND_PERFORMANCE.md)
- [Security and Data Model](docs/SECURITY_AND_DATA_MODEL.md)
- [Supabase and Admin Setup](docs/SETUP_AND_ADMIN.md)
- [MVP Backlog](docs/MVP_BACKLOG.md)
- [January 2027 Launch Runbook](docs/JANUARY_2027_LAUNCH_RUNBOOK.md)


### CampusPulse attendance analytics

- Student and approved teacher dashboards link to a read-only attendance and lecture-history report.
- Student view includes attendance percentage, subject breakdown, lecture dates, check-in time and present/absent/late/excused status.
- Teacher view shows per-student attendance percentages and present/late/absent counts, plus the lecture register for assigned classes.
- Verified-email identity mappings are kept private and automatically backfill earlier lectures when a student registers or a teacher is approved later.
- CampusPulse remains the source of truth. A private outbox sends changes to the R-Alpha mirror through a bearer-secret protected server endpoint; verified email matching links accounts across the two separate Supabase projects.
- The CampusPulse Edge Function and five-minute Cron job are deployed. On 24 December 2026, the R-Alpha and CampusPulse Vault secrets were synchronized and their SHA-256 fingerprints verified to match. The Vercel production variable still needs independent verification because Vercel project access returned 403; a real attendance event and delivery-log inspection are also outstanding.

### Mock-test engine

- Configurable section navigation, test duration, marks per correct answer and negative marking.
- Per-section score breakdown with correct, wrong and unanswered counts.
- Scores are recalculated against private database answer keys on insert; the client cannot submit its own score.
- The current 24-question starter is general original practice, not an official exam-specific paper.
