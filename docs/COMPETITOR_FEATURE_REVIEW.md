# Competitor feature review and R-Alpha implementation plan

Review date: 20 December 2026

This review uses publicly described features from the official Physics Wallah app listing, Unacademy website/app listing and help centre, Vedantu app listing, and Khan Academy's student-dashboard documentation. It is a product workflow comparison, not a claim that every competitor feature is available to every learner or subscription.

## Feature comparison

| Product | Publicly described workflows | R-Alpha decision |
|---|---|---|
| Physics Wallah | Batch-oriented study home, upcoming classes, tests, doubts, community, preparation meter, offline resources and practice | Adopt a batch-aware learning home, class schedule, practice entry points and progress overview. Keep offline video downloads out of scope until licensed hosting and device security exist. |
| Unacademy | Live and recorded courses, educator discovery, notes, syllabus, mock tests, PYQs, study planner, doubt clearing and detailed test analysis | Adopt structured courses, lesson links, study planning, practice and analytics. Add exam-specific question banks only with reviewed content provenance. |
| Vedantu | Interactive live lessons, instant doubt solving, in-class quizzes, leaderboards and revision resources | Adopt lightweight lesson engagement, quizzes and a moderated doubt workflow. Do not introduce public leaderboards until anti-abuse and privacy rules are defined. |
| Khan Academy | Mastery progress, assignments, due-date queue and class-level learning dashboard | Adopt a mastery model and an actionable learning queue. Keep mastery labels tied to actual reviewed question data, not attendance or raw watch time. |

## Already implemented in R-Alpha

- Student course directory with academic and other-learning categories.
- Reviewed teacher directory and teacher application/moderation.
- Course sections and lessons, YouTube privacy-enhanced embeds, and external links for supported class resources.
- Free course enrolment and per-lesson completion tracking.
- Seven-day study roadmap with guest-local and signed-in account sync.
- Timed section-based starter mock, server-side answer-key scoring, saved attempts and topic analytics.
- CampusPulse attendance and lecture-history mirror, subject/month breakdown and teacher/admin student summary.
- Official exam calendar, scholarships, opportunities and saved Opportunity Passport.
- Private notification inbox and in-app deadline reminders.

## Implemented in this upgrade

- Reworked the Learning page into a practical learning hub with direct links to courses, roadmap, practice, analytics, CampusPulse attendance, exam calendar, verified teachers, scholarships and opportunities.
- Added a five-step learning cycle to help students move from course selection to planning, lessons, practice and review.
- Made the free-first and source-verification rules explicit on the hub.
- Kept the page server-rendered and CSS-only; no additional client bundle, animation package or third-party SDK.

## Recommended next priorities

### P0: launch reliability
1. Complete real student/teacher/admin sign-in and role-specific end-to-end tests.
2. Resolve the CampusPulse shared-secret mismatch before describing attendance sync as live.
3. Validate course enrolment, lesson progress, student data isolation and teacher access with separate test accounts.
4. Complete legal review, retention policy, backup/restore drill, monitoring and mobile accessibility QA.

### P1: stronger classroom experience
1. Batch/course timetable with upcoming and missed lessons.
2. Student learning queue: due assignments, next lesson, pending practice and overdue work.
3. Teacher-authored assignments with due dates, submissions, feedback and student status.
4. Course-level progress and completion certificates based on explicit criteria.
5. Doubt tickets with image/file attachment, subject/course context, teacher response and status.

### P2: deeper exam preparation
1. Exam-specific syllabus mapped to chapters and topics.
2. Reviewed question banks, PYQs with provenance/licensing, sectional tests and full mocks.
3. Per-topic mastery levels calculated from sufficient question evidence.
4. Post-test review: weak topics, careless errors, time per question and suggested revision.
5. Current-affairs notes and answer-writing workflows for relevant exams.

### P3: live and recorded delivery
1. Teacher scheduling and reminders for live sessions.
2. Integrations with established meeting/video providers rather than building video infrastructure prematurely.
3. Licensed recording storage, access controls, captions/transcripts and playback progress.
4. Offline downloads only after encryption, expiry and content licensing are addressed.

### P4: student support and community
1. Moderated course discussion spaces and doubt rooms.
2. Opt-in peer study groups and teacher office hours.
3. Scholarship and opportunity recommendations based on student-entered eligibility, with clear explanation and official-source links.
4. Optional parent/guardian progress reports with student consent and role-based access.

## Product guardrails

- Do not copy competitor branding, page layouts, videos, question banks or proprietary content.
- Do not claim AI doubt solving, live teaching, offline downloads, rank prediction, certificates or messaging integrations until they are actually implemented and tested.
- Keep official deadlines, eligibility, prices and course status traceable to a source.
- Keep core discovery and essential student information free.
- Prefer small server-rendered pages and progressive enhancement for low-bandwidth devices.


## YouTube topic discovery and in-page previews

- Course directory searches now show a related-video section when a student searches by course title or subject.
- Course detail pages automatically search YouTube using the course title and subject.
- Students can refine the video topic, see video thumbnails and channel names, preview an embeddable video in-page, or open the original YouTube watch page.
- Search is server-side through the official YouTube Data API v3. The API key is never sent to the browser.
- Configure `YOUTUBE_API_KEY` in Vercel Project Settings → Environment Variables for Production and Preview, then redeploy. Create/restrict the key in Google Cloud Console to the YouTube Data API v3 and set sensible quota alerts.
- Without the key, the interface gives a direct YouTube search fallback and clearly explains why inline previews are unavailable.
- The endpoint limits requests to 12 relevant, embeddable results, uses moderate safe search, and caches successful results briefly. YouTube creators retain ownership and control over their videos.
