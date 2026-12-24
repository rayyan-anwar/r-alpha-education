# Supabase and first-admin setup

## Project

- Project: `r-alpha-education`
- Region: `ap-south-1` (Mumbai)
- Database: dedicated to R-Alpha Education; never share with CampusPulse.
- Browser-safe API configuration is already stored in Vercel project environment variables.
- Vercel Node runtime is pinned to 22.x and the serverless function region is set to Mumbai (bom1), close to the Supabase database.

## One-time Auth URL configuration

In the Supabase dashboard, open **Authentication → URL Configuration**:
1. Set **Site URL** to `https://r-alpha-education.vercel.app`.
2. Add `https://r-alpha-education.vercel.app/auth/callback` to the redirect URL allowlist.
3. Add `http://localhost:3000/auth/callback` for local development.
4. Save the changes.

The app supports both PKCE `code` callbacks and token-hash callbacks. For custom email templates, preserve the callback route and include the `token_hash` and `type` parameters as described in the current Supabase SSR guide.

## Google and Facebook sign-in providers

The login page includes Google and Facebook sign-in options, alongside email/password and email magic-link access. To activate Google, configure its OAuth client ID and client secret in Supabase Authentication → Sign In / Providers → Google. To activate Facebook, configure the Facebook App ID and App Secret under the Facebook provider. For each provider, add the Supabase callback URL shown in its provider panel to the provider developer console. Do not put provider secrets in GitHub or Vercel `NEXT_PUBLIC_` variables. Social sign-in remains unavailable until provider credentials and redirect settings are saved.

## Create the first administrator

New registrations receive the `student` role automatically. No public client can grant itself admin, editor or teacher permissions.

After the project owner signs in once using the production site, open **Supabase → SQL Editor** and run the following statement, replacing the placeholder with the owner's exact verified email address:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('YOUR_VERIFIED_OWNER_EMAIL')
on conflict (user_id, role) do nothing;
```

Confirm that exactly one row was inserted or already existed. Do not run this with an email address supplied by an untrusted visitor. Keep admin access limited to trusted maintainers.

## Local development

Copy `.env.example` to `.env.local` and fill in the project URL and publishable key from the Supabase project Connect dialog. Never use a service-role or secret key in a `NEXT_PUBLIC_` variable or browser code.

Run:

```bash
npm install
npm run dev
```

## Editorial workflow

1. An editor creates an opportunity, scholarship, exam notice or course as a draft.
2. The editor opens the original official notice and checks the issuing authority, eligibility, dates and current status.
3. The editor confirms the review checkbox and publishes.
4. Public pages display only published records (and explicitly tentative records) with the original notice and verification timestamp. Course listings are published only after reviewing the programme and destination. Teacher approval runs transactionally, creates the approved public profile and grants the teacher role.

A source directory is not a live vacancy feed. Do not seed examples that could be mistaken for real opportunities. Review records again when the issuing authority updates or withdraws a notice.

## Remaining release work

- Confirm the production and local Auth callback URLs in Supabase.
- Test magic-link email delivery; configure a production SMTP sender if the default sender is rate-limited.
- Add Google and Facebook OAuth credentials in Supabase if social sign-in is required. Application actions and buttons are implemented, but each provider must be configured and tested.
- The owner/admin account is already provisioned. Do not repeat the bootstrap grant unless the role audit shows it is missing. Keep the independent editor role separate from the owner account.
- Test sign-in, sign-out, account isolation, teacher approval, course enrolment, quiz attempts, progress and deadline reminders with separate test accounts.
- Add reviewed, current opportunity, scholarship, exam and course content with official source provenance. Do not publish placeholder records.
- Admins can correct published opportunities, scholarships, exam notices and courses. Corrections update the immutable before/after audit log. Independent two-person review is implemented and database-enforced. Admins can permanently delete only withdrawn/expired editorial records or archived courses after typing DELETE. Database triggers block deletion when learner Passport, notification, course enrolment, saved-course or lesson records depend on the item, and the deletion audit remains. Account-data deletion and retention must follow the separately approved legal schedule.
- Payment processing, hosted recorded-lesson delivery, embedded live-video streaming, email/push/WhatsApp delivery and external integrations require provider choices and credentials. Course live-session scheduling and doubt threads are implemented; sessions currently open external HTTPS meeting links.
- Complete backup/restore drills, monitoring, legal review, consent and retention/deletion schedule, accessibility and real-device QA before public launch.


## CampusPulse attendance reporting

The dashboard links to **Attendance & lecture history** at `/attendance`. This page is a read-only reporting mirror; CampusPulse remains the source of truth for check-ins, attendance corrections and monthly registers.

The R-Alpha Supabase project must have migrations `20261220065000_campuspulse_attendance_mirror.sql`, `20261220065500_allow_late_attendance_without_checkin_time.sql`, `20261220065600_protect_campuspulse_attendance_from_stale_events.sql` and `20261220070000_secure_campuspulse_sync_rpc.sql`, `20261220071000_backfill_campuspulse_attendance_identity_links.sql`, `20261220071500_deduplicate_campuspulse_identity_mapping_batch.sql` and `20261220072000_move_campuspulse_sync_definer_to_private_schema.sql` applied. Configure these server-only production variables in Vercel:

- `CAMPUSPULSE_SYNC_SECRET`: at least 32 random bytes, shared only with the CampusPulse Edge Function.

CampusPulse sends events to `/api/integrations/campuspulse/attendance` using the shared bearer secret. The route uses the public Supabase publishable key and a narrowly scoped, Vault-backed RPC; it does not require a service-role key in Vercel. Records are linked only when student/teacher emails match verified R-Alpha Auth accounts; the teacher must also have the approved `teacher` role. Keep the same verified email on both platforms. Private identity mappings also backfill older attendance records automatically when a student later registers or a teacher role is approved. Unmatched records are stored without a user link and are not visible to students or teachers.

Shared-secret status checked on 24 December 2026: the R-Alpha Vault entry `r_alpha_campuspulse_sync_secret` and CampusPulse Vault entry `campuspulse_r_alpha_sync_secret` have been synchronized, and SHA-256 fingerprints were verified to match. The Vercel production variable `CAMPUSPULSE_SYNC_SECRET` was previously documented as matching the R-Alpha Vault entry, but this could not be independently re-verified on 24 December because Vercel project access returned 403. Before relying on production sync, verify that the Vercel production variable matches the Vault value without exposing it, then redeploy if it was changed. Do not print or commit the secret, and never place it in a `NEXT_PUBLIC_` variable. CampusPulse's five-minute Cron job is active. A real attendance event and delivery-log inspection are still required for end-to-end verification. The deployed Edge Function independently verifies the secret in constant time. Do not merge the two Supabase databases.
