# R-Alpha Exam Intelligence Architecture

## Objective

Continuously discover official Indian examination and recruitment notices, extract structured evidence, identify changes, and feed the editorial review workflow and exam calendar. The system reduces manual monitoring; it does not invent dates or silently overwrite published schedules.

## Data flow

1. **Source registry**: controlled allowlist in `config/exam-sources.json`. Government authorities include UPSC, SSC, NTA, IBPS, SBI Careers, RBI Opportunities, RRB Apply, CTET, UPPSC and UPSSSC. SarkariResult is registered separately as a third-party discovery aggregator, never as a government authority.
2. **Scheduled collector**: GitHub Actions runs every six hours and can be triggered manually. It respects each authority's `robots.txt`, uses a descriptive user agent, rate-limits requests, follows only links on the authority's allowlisted host, and records per-source success/failure.
3. **Document extraction**: HTML text and linked PDFs are downloaded; PDF text is extracted with `pypdf`. Notice titles, categories (jobs, online forms, admit cards, results, answer keys, entrance exams, school/board exams, admissions, syllabi and scholarships), date mentions, canonical URL and a limited source excerpt are captured. For SarkariResult, outbound government/education-domain URLs are retained as destination references; they are not crawled through the aggregator adapter.
4. **Deduplication and change detection**: `(source_id, canonical_url)` is the stable notice identity. A SHA-256 hash identifies changed source material. Changed notices return to `pending_review`.
5. **Candidate queue**: `exam_notice_candidates` stores the evidence. Extracted dates are explicitly marked `unverified`; the collector does not insert directly into `exam_events`.
6. **Editorial verification**: an authorised editor checks the original notice, corrigenda, date semantics (notification, application start/end, admit card, exam, answer key, result), and current status.
7. **Publication**: only the existing secure editorial publication workflow may publish verified calendar events. Public calendar entries link to the original notice and distinguish tentative from officially notified dates.
8. **Monitoring**: `collector_runs` and `exam_source_registry` record freshness, HTTP status, failures and item counts.

## Data model

- `exam_source_registry`: source identity, source type (`official` or `aggregator`), hostname, enabled flag, fetch interval, last success and last error.
- `exam_notice_candidates`: source evidence, extracted date mentions, hash, review status and publication status.
- `list_exam_notice_candidates()` and `review_exam_notice_candidate(...)`: authenticated admin/editor-only RPCs. The tables remain inaccessible directly to browser roles.
- Existing `sources`, `collected_notices`, `collected_notice_revisions`, `collector_runs` and `exam_events` remain the existing notice/calendar foundation. The new candidate queue is separate so unreviewed extraction cannot leak into the public calendar.

## Verification states

- `pending_review`: discovered or changed; not safe to publish.
- `verified_official`: an editor checked the original official notice.
- `rejected`: irrelevant, duplicate, unofficial or invalid.
- `superseded`: replaced by a newer notice/corrigendum.

Calendar date status must distinguish tentative from officially notified. A yearly calendar is not necessarily an exam-specific notification. A revised notice must supersede the previous schedule without deleting audit history.

## Operational setup

Configure these GitHub Actions repository secrets:

- `SUPABASE_URL`: Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: service-role secret. Store only in GitHub Actions secrets; never in browser code, repository files, logs or `NEXT_PUBLIC_*` variables.

Then run **Actions → Exam Intelligence Collector → Run workflow** once. It also runs every six hours. Check the job and rows in `exam_source_registry` / `collector_runs`.

## Known limits and next adapters

- The first collector is a conservative HTML/PDF link crawler, not a universal crawler. It cannot guarantee every exam on the internet is found.
- Some portals render notices with JavaScript, require sessions, expose RSS/XML feeds, or block automated access. Add a source-specific adapter rather than bypassing access controls.
- OCR for scanned PDFs, regional RRB sites, all State PSCs, state education boards, defence recruitment, university entrance exams and professional regulators are future coverage expansions.
- Date extraction identifies date mentions, not their meaning. Editorial verification is mandatory before public calendar publication.
- Respect each source's terms, robots rules, rate limits, copyright and attribution. SarkariResult is used only for discovery: retain its source attribution, store a shorter excerpt, and direct learners to the original government/institutional notice for final details. Do not mirror its full page or imply SarkariResult is an official authority.

## Phase 1 acceptance criteria

- Each enabled source records success or failure per run.
- Every candidate retains its official source URL and content hash.
- Unchanged content does not reset an editor's verification status.
- Changed content is queued for review again.
- No candidate is automatically published as an exam event.
- Service-role credentials never reach the client or repository.
