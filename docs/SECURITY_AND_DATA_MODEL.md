# Security and Data Model

## Deployment boundary

R-Alpha Education must use its own Supabase project. Do not connect it to CampusPulse or another product database. Never commit Supabase secrets, service-role keys, passwords or deployment environment files.

Required deployment variables (configure in the hosting dashboard, not Git):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Server-only service role key only if a trusted server operation genuinely requires it. Never expose it to the browser.

## Initial schema

The first migration creates:
- `profiles`: student profile basics, keyed to Supabase Auth.
- `user_roles`: separate protected role grants. Client users cannot grant themselves teacher, editor or admin.
- `sources`: issuing authorities and official source URLs.
- `opportunities` and `scholarships`: editorially managed listings with eligibility, dates, status and verification metadata.
- `opportunity_applications`: each student's private Opportunity Passport entries and stages.
- `exam_events`: sourced exam notices with confirmed/tentative status and verification metadata.
- `study_progress`: private checklist progress.
- `teacher_applications` and `teacher_profiles`: moderation before public teacher discovery.
- `courses`: reviewed course catalogue with free/paid metadata and optional approved instructor association.

Course delivery, payments, live classes and notifications are deliberately not in the initial schema. Add them only when their operating model, consent, licensing and support requirements are defined.

## Authorization model

- Anonymous users can read only published opportunities, public source records, published exam events and approved teacher profiles.
- Authenticated users can read/update their own profile and manage only their own passport and study progress.
- Authenticated users may submit a teacher application but cannot approve it.
- Editors/admins can manage editorial records through role-checked policies.
- Role grants are not editable through public client policies. Initial admin grants must be applied by a trusted project owner through SQL or a secure server-side administrative process.
- Supabase RLS is mandatory on every table exposed through the API.

## Content integrity

A record is publishable only when its official source, eligibility, publication date, deadline/status and verification timestamp have been reviewed. Tentative dates must be explicitly labelled. Expired or corrected records remain traceable; do not silently rewrite history.

## Before production

- Dedicated Supabase project created in Mumbai on the free $0/month quote.
- Initial schema, RLS policies and policy/index refinement migrations applied and verified.
- Vercel public project URL and publishable key configured; Auth redirect URLs still need dashboard setup.
- Configure hosting environment variables without exposing secrets.
- Implement server-side authorization for every editorial write.
- Add privacy policy, terms, consent and deletion/retention process.
- Test anonymous, student, teacher, editor and admin access separately.
- Test backup/restore, rate limits, audit trail and incident response.
- Run dependency audit and browser/device accessibility checks.


## Current deployment wiring
The dedicated database reference is `sgpikbtpcbrdgfwscsxx`. The project is in `ap-south-1`. Vercel environment variables are configured for production, preview and development. No service-role key is exposed to the client.

The Supabase security advisor returned no security lints after the initial schema was applied. Performance advisor warnings were reviewed; foreign-key indexes were added and editor management policies were split by action to avoid duplicate permissive SELECT policies. Re-run advisors after future schema changes.


## Latest database advisor review (24 December 2026)

- Security advisor: one warning remains because leaked-password protection is disabled in Supabase Auth. Enable it in the Auth password-security settings before broad public launch.
- Eight RLS-without-policy informational findings are limited to private-schema internal tables and collector tables. Explicit privilege checks confirm that anonymous and authenticated roles cannot read the collector run/revision tables.
- Performance advisor: the three certificate foreign-key index findings were fixed. Unused-index notices remain informational while the production dataset and query workload are small; do not remove indexes solely because the empty tables have not exercised them.
- Health advisor: no findings.

## Certificate verification privacy boundary

Public certificate verification uses the verification code to locate a record, but anonymous access is restricted to the display fields required by the public verification page: certificate number, verification code, recipient name and role, certificate type, course title, issue date and revocation status. Anonymous access cannot read the certificate owner UUID, course UUID, issuer/revoker UUIDs or internal revocation reason. Authenticated certificate reads remain subject to owner/admin row-level security. Issuance functions execute in the private schema; public wrappers are security-invoker functions.


## HTTP response hardening
The Next.js application sends baseline browser headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, strict-origin referrer policy, a restrictive permissions policy for camera/microphone/location, and HSTS for HTTPS production traffic. This is baseline hardening, not a substitute for a reviewed Content Security Policy or penetration test.
