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

### Teacher content insights and private messaging

- Enrolled student lesson views are recorded when a published lesson enters the learner's viewport; the owning teacher can see the learner, lesson and first-view timestamp inside the teacher dashboard.
- Students are informed that lesson-view records are visible to their course teacher. Only the student and the owning approved teacher can read the relevant view records.
- Private course messages are available to enrolled students and the approved teacher who owns that course. Messages are protected by row-level security, delivered to open conversations through Supabase Realtime, and show read receipts when the other participant opens the conversation.
- The live classroom schedules and links to external Zoom or Google Meet meetings. Video, audio, screen sharing and recording remain hosted by the meeting provider; native in-platform video conferencing is not currently implemented.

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
- Learning search provides YouTube video discovery, SlideShare deck search links and an NDLI Search & Discovery link. NDLI confirmed by email that R-Alpha may access its website and use its content; NDLI materials are attributed to NDLI. Additional discovery links cover DIKSHA, OER Commons, Wikibooks, Open Textbook Library, Wikimedia Commons, OpenStax and MIT OpenCourseWare. For these other repositories, reuse is checked per item: commercial reuse is limited to public-domain, CC BY and CC BY-SA materials unless the rights holder grants separate permission; NC items are not used commercially, and ND items are not modified. SlideShare and these added repositories are outbound search links, not undocumented server-side API integrations.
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
- Google Programmable Search Engine or Vertex AI Search can power trusted-source search when its server-side credentials are configured. NDLI discovery uses the official portal and NDLI attribution under the permission confirmed to R-Alpha; no undocumented NDLI API is assumed. Other added repositories are discovery links only until an approved API/feed or a resource-level ingestion method is configured. The API intentionally reports `configured: false` when those credentials are absent; it must not imply that Google search is active in that state.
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
- [Developer Guide and Contribution Rules](docs/DEVELOPER_GUIDE.md)
- [Product Direction](docs/PRODUCT_DIRECTION.md)
- [Product Specification](docs/PRODUCT_SPEC.md)
- [Design System](docs/DESIGN.md)
- [Design and Performance](docs/DESIGN_AND_PERFORMANCE.md)
- [Security and Data Model](docs/SECURITY_AND_DATA_MODEL.md)
- [Database Portability and Recovery](docs/DB_PORTABILITY_AND_RECOVERY.md)
- [Supabase and Admin Setup](docs/SETUP_AND_ADMIN.md)
- [MVP Backlog](docs/MVP_BACKLOG.md)
- [January 2027 Launch Runbook](docs/JANUARY_2027_LAUNCH_RUNBOOK.md)
- [90-Day Zero-Budget Launch Plan](docs/90_DAY_ZERO_BUDGET_LAUNCH_PLAN.md)

## 90-day launch approach
- Start with free learning content across the platform's audience segments, but run one pilot cohort at a time.
- Use teacher revenue sharing rather than fixed salaries during the zero-budget pilot.
- Keep paid enrolment disabled until payment, refund, invoice, teacher settlement, legal and tax workflows pass end-to-end testing.
- Track real teacher approvals, active learners, course completion and reconciled receipts; never fabricate launch metrics.

### Mock-test engine

- Configurable section navigation, test duration, marks per correct answer and negative marking.
- Per-section score breakdown with correct, wrong and unanswered counts.
- Scores are recalculated against private database answer keys on insert; the client cannot submit its own score.
- The current 24-question starter is general original practice, not an official exam-specific paper.
