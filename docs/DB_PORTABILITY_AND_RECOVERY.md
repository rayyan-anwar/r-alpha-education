# Database portability and recovery plan

**Current provider:** Supabase Postgres (Mumbai, `ap-south-1`)  
**Application:** R-Alpha Education  
**Decision:** Keep Supabase for the current release. Do not migrate providers just to preserve the option to migrate later.

## Portability principles

- PostgreSQL is the durable data layer. Keep business rules in documented SQL migrations and ordinary PostgreSQL constraints where practical.
- Keep provider-specific features (Supabase Auth, Storage, Realtime, Edge Functions and RPC helpers) behind application service modules. Do not spread provider calls throughout UI components.
- Keep a canonical, ordered SQL migration history in `supabase/migrations/`. Never edit an already-applied migration; add a new migration for every schema change.
- Keep generated database types in source control and regenerate them after schema changes.
- Keep secrets and connection strings in deployment secret stores only. Never commit database passwords, service-role keys, JWT secrets, or production exports.
- Treat Auth identities, Storage objects, Realtime subscriptions, scheduled jobs and edge functions as separate migration workstreams. A Postgres dump alone does not move those services.

## Before any provider migration

1. Schedule a maintenance window and freeze writes (or establish a tested change-data-capture plan).
2. Take a fresh database backup/export and separately inventory Auth users, Storage buckets/objects, database extensions, scheduled jobs, Edge Functions, secrets, OAuth providers, email templates and redirect URLs.
3. Restore the database export into a staging PostgreSQL instance first. Apply the repository migrations there and compare schema, row counts, constraints, indexes, RLS policies, grants, triggers and functions.
4. Migrate Auth identities deliberately. Preserve user UUIDs where possible; otherwise use a verified identity mapping and test account recovery. Never copy password hashes or auth internals by hand without a supported migration procedure.
5. Copy Storage objects and preserve object paths/metadata. Recreate signed-URL behavior and access policies.
6. Port provider-specific functions and Realtime behavior to the replacement services, or keep a compatibility API layer.
7. Run role-based end-to-end tests for guest, student, teacher, coaching owner/staff, editor and administrator accounts. Verify private records cannot cross account or tenant boundaries.
8. Perform a final write freeze, delta sync, DNS/environment switch, smoke test and rollback rehearsal. Keep the old database read-only until the new system is accepted.
9. Retain encrypted backups according to the approved retention policy and verify restore, not just backup creation.

## Backup and restore controls

- Confirm the active Supabase plan's backup frequency and retention in the dashboard; do not assume a plan or retention period.
- Export schema/migrations to Git and take a separate data backup before risky schema changes or provider migration.
- Store encrypted exports outside the application repository with access restricted to trusted maintainers.
- Perform a restore drill in a non-production project at least before launch and after material changes to the data model.
- Record backup timestamp, source project, schema/migration version, export checksum, restore target, row-count checks and test results.
- A successful backup job is not proof of recoverability. The release gate is a completed restore drill.

## Current baseline

The live Supabase migration ledger contains **122** applied migrations through `20261227161713_add_coaching_foreign_key_indexes`. The repository contains the corresponding ordered SQL migration history. The production schema has been inspected with the Supabase schema tooling; this documentation does not claim that a backup export or restore drill has been completed.

## Routine commands

Run these from a trusted local environment with the Supabase CLI installed and linked to the intended project. Check `supabase --help` and `supabase db --help` first because CLI v3 changes defaults and asks for confirmation before hosted changes.

```bash
# Inspect CLI and database command syntax
supabase --version
supabase db --help

# Generate a schema diff / review migration history locally
supabase migration list

# Generate types after schema changes (use the project's exact CLI version)
supabase gen types typescript --linked --schema public > types/database.ts
```

Do not run a production restore, reset, destructive migration, or provider cutover as part of routine deployment.

## Launch blockers still requiring operational evidence

- A non-production restore drill has not yet been evidenced.
- Confirm backup frequency/retention in the current Supabase plan.
- Verify Auth user export/restore strategy and Storage object backup separately.
- Complete a provider-neutral service-boundary review before adding a second database provider.

## Related documentation

- [Architecture](./ARCHITECTURE.md)
- [Security and Data Model](./SECURITY_AND_DATA_MODEL.md)
- [January 2027 Launch Runbook](./JANUARY_2027_LAUNCH_RUNBOOK.md)
