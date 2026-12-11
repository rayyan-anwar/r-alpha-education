# R-Alpha Education

**Learn. Prepare. Apply. Grow.**

R-Alpha Education is a free-first student learning and career information platform. Its purpose is to help students move from learning to preparation and from preparation to practical opportunities.

## Product principles
- Core discovery and essential student information remain free.
- Optional paid tutoring or advanced practice must add value, not hide the basics.
- Every published opportunity must link to an official source and show eligibility, dates, status and a verification timestamp.
- Never invent vacancies, deadlines, eligibility rules, salaries or exam notices.
- Teachers and course providers require review before public listing.
- Build for low-bandwidth access, mobile usability and accessibility.

## Public sections
- **Learning**: structured subjects, teacher directory, recorded and live learning (planned).
- **Exam preparation**: UPSC, SSC, Banking, Railway, Defence, State PSC and Teaching pathways; quizzes and mock tests (planned).
- **Jobs & careers**: government and private roles, internships and apprenticeships.
- **Scholarships & admissions**: official portals, schemes, entrance examinations and admissions information.

## Current implementation
The public frontend now includes a responsive homepage and separate pages for Learning, Exam Preparation, Jobs & Careers, and Scholarships & Admissions. It uses Next.js App Router server components and plain CSS, with no UI component framework, animation package, icon dependency or remote font dependency.

The opportunity and scholarship pages currently provide official source directories. They are not live vacancy or scheme databases. The learning and exam pages describe planned modules and do not claim that course enrolment, quizzes or mock tests are operational.

## Product roadmap
1. **Public foundation**: responsive pages, navigation, content taxonomy, trust and verification standards.
2. **Opportunity catalogue**: verified records, search, filters, editorial review and saved items.
3. **Exam practice**: syllabus tracker, daily quizzes, question bank and mock tests.
4. **Accounts and learning**: student/teacher accounts, moderated teacher profiles, course delivery and progress.
5. **Production readiness**: role-based administration, notifications, privacy controls, audit logs, backups, monitoring and security review.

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
