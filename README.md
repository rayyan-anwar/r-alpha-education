# R-Alpha Education

**Learn. Prepare. Apply. Grow.**

R-Alpha Education is a free-first student learning and career information platform.

## Product principles
- Core discovery and essential student information remain free.
- Optional paid tutoring or advanced practice must add value, not hide the basics.
- Every published opportunity must link to an official source and show eligibility, dates, status and a verification timestamp.
- Never invent vacancies, deadlines, eligibility rules, salaries or exam notices.
- Teachers and course providers require review before public listing.
- Build for low-bandwidth access, mobile usability and accessibility.

## Current implementation
- Responsive homepage and separate Learning, Exam Preparation, Practice, Official Exam Calendar, Opportunities, Scholarships, Passport and Roadmap pages.
- Opportunity Passport: browser-local opportunity capture, source URL, deadline, stage tracking, filtering and removal.
- Study Roadmap: seven-step weekly checklist with browser-local progress.
- Practice: original eight-question mixed aptitude starter set with answer feedback and explanations, plus a general topic checklist.
- Official source directories for UPSC, SSC, Railway Recruitment Boards, IBPS and scholarship/career portals.

These are single-device frontend features. They do not provide student accounts, secure cross-device sync, a verified live vacancy database, an official exam-date feed, teacher enrolment or an admin publishing workflow. Practice questions are original starter material, not official exam papers or a complete syllabus.

## Product roadmap
1. Public foundation and verification standards.
2. Verified opportunity catalogue, search, filters and editorial review.
3. Reviewed question bank, syllabus tracking, timed mock tests and results.
4. Student/teacher accounts, moderated profiles, course delivery and progress.
5. Role-based administration, notifications, privacy controls, audit logs, backups, monitoring and security review.

## Trust and verification
A source directory is not a list of active vacancies. Each published opportunity record must include the official source URL, publication date, deadline, eligibility summary, status, verification timestamp and editor review state. Expired or corrected listings must be marked accordingly. Content must be original, licensed or otherwise permitted for use.

## Official source directory
- UPSC: https://www.upsc.gov.in/
- SSC: https://ssc.gov.in/
- Railway Recruitment Boards: https://www.rrbcdg.gov.in/
- IBPS: https://www.ibps.in/
- Employment News: https://employmentnews.gov.in/
- National Career Service: https://www.ncs.gov.in/
- National Scholarship Portal: https://scholarships.gov.in/
- Apprenticeship India: https://www.apprenticeshipindia.gov.in/

## Local development
- Node.js 20 or later
- `npm install`
- `npm run dev`

Quality commands: `npm run lint`, `npm run typecheck`, `npm run build`.

See [Product Direction](docs/PRODUCT_DIRECTION.md), [Design and Performance](docs/DESIGN_AND_PERFORMANCE.md), [Product Specification](docs/PRODUCT_SPEC.md) and [MVP Backlog](docs/MVP_BACKLOG.md).
