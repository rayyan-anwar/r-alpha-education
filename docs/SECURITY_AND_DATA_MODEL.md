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
- `opportunities`: editorially managed listings with eligibility, dates, status and verification metadata.
- `opportunity_applications`: each student's private Opportunity Passport entries and stages.
- `exam_events`: sourced exam notices with confirmed/tentative status and verification metadata.
- `study_progress`: private checklist progress.
- `teacher_applications` and `teacher_profiles`: moderation before public teacher discovery.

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

- Create the dedicated Supabase project and confirm its region and billing tier.
- Apply migrations and inspect RLS policies.
- Configure Auth redirect URLs and allowed origins.
- Configure hosting environment variables without exposing secrets.
- Implement server-side authorization for every editorial write.
- Add privacy policy, terms, consent and deletion/retention process.
- Test anonymous, student, teacher, editor and admin access separately.
- Test backup/restore, rate limits, audit trail and incident response.
- Run dependency audit and browser/device accessibility checks.
