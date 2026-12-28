# Developer Guide

For anyone maintaining R-Alpha Education, including developers who did not build the original code.

## 1. Before changing code

1. Read the root [README](../README.md) and [Architecture](./ARCHITECTURE.md).
2. Identify the domain owner for the feature.
3. Trace the page, server action/API handler, business logic, repository and related SQL migrations.
4. Check whether the feature already exists before adding a second implementation.
5. Preserve existing behavior unless the task explicitly changes it.

## 2. Local setup

- Use Node.js 22.x.
- Copy `.env.example` to `.env.local`.
- Use a development Supabase project, never production for experiments.
- Install with `npm ci`; start with `npm run dev`.

Quality commands:

```bash
npm run lint
npm run typecheck
npm run build
```

Never commit `.env.local`, credentials, service-role keys, production exports or user data.

## 3. Where code belongs

| Change | Location |
|---|---|
| Route rendering and layout | `app/<route>/page.tsx` |
| Server-side mutation for a route | `app/<route>/actions.ts` |
| HTTP API contract | `app/api/<domain>/<operation>/route.ts` |
| Business rules and workflows | `lib/modules/<domain>/` |
| Database reads/writes | Repository inside the owning domain |
| Supabase client construction | `lib/supabase/` or `lib/integrations/supabase/` |
| Shared UI | `components/shared/` |
| Reusable visual primitive | `components/ui/` |
| Schema change | New file in `supabase/migrations/` |
| Durable technical decision | `docs/decisions/` |

The repository is moving toward these boundaries incrementally. If a domain folder does not exist yet, create it for new business logic rather than adding more logic to a page component.

## 4. Naming and TypeScript

- Use descriptive names that express the business concept.
- Use `camelCase` for variables/functions and `PascalCase` for React components and types.
- Avoid `any`; use generated database types at repository boundaries and domain types inside modules.
- TypeScript types do not validate HTTP input. Validate all untrusted data at the boundary.
- Return explicit errors/results. Never swallow an error or return fake success.
- Keep functions focused. Comment why a non-obvious decision exists, not what every line does.

## 5. Database and migration rules

- Every table has one domain owner. Document its purpose, sensitive columns, retention, relationships and RLS rules.
- Migrations are append-only. Never edit a migration already applied to a shared environment.
- Use timestamped names such as `YYYYMMDDHHMMSS_add_learning_progress_index.sql`.
- Review RLS policies, grants, indexes, constraints and rollback impact with every schema change.
- Never disable RLS to make a feature work.
- Never expose privileged keys to browser code.
- Regenerate `lib/supabase/database.types.ts` after schema changes and review the diff.
- Test both permitted and denied access to sensitive rows.
- Never seed fake users or live-looking public opportunities into production.

## 6. API and server-action rules

- Authenticate the caller on the server.
- Authorize the action against the requested resource and role, not just the URL.
- Validate payload shape, lengths, enums and identifiers.
- Rate-limit sensitive writes and abuse-prone operations.
- Return stable response shapes and appropriate HTTP status codes.
- Do not expose SQL errors, stack traces or secrets to clients.
- Make retryable operations idempotent where possible.

## 7. UI and product rules

- Keep the product lightweight, mobile-first, accessible and professional.
- Preserve the approved homepage, shared navigation, infinity identity animation and established design tokens unless a task explicitly requests a change.
- Respect reduced-motion preferences and keyboard navigation.
- Do not add a large dependency for a small effect.
- Provide honest loading, empty and error states. Never label an unbuilt feature as available.
- Public jobs, scholarships and exam information must show source and verification state.

## 8. Pull request checklist

- [ ] Existing behavior understood and preserved.
- [ ] Lint and TypeScript checks pass.
- [ ] Production build succeeds.
- [ ] Tests cover success, invalid input and denied access.
- [ ] RLS and grants reviewed for database changes.
- [ ] Mobile and desktop checked for UI changes.
- [ ] No secrets, personal data or fabricated content committed.
- [ ] Documentation and environment examples updated.
- [ ] Migration is additive and safe for existing data.
- [ ] Deployment status checked separately. A merged commit is not proof of production release.

## 9. Pull request description

Include:

- **Purpose:** User or operational problem solved.
- **Domain:** Owning module.
- **Behavior:** What changes and what stays the same.
- **Data:** Tables, migrations, RLS and retention impact.
- **Security:** Authentication, authorization, validation and rate limits.
- **Verification:** Commands and manual tests actually run.
- **Deployment:** Commit, deployment status and smoke-test result, if available.

## 10. When to split a module

Do not split based on file count alone. Extract a domain only when it has a stable contract, clear data ownership, independent scaling/security needs and reliable monitoring. First isolate its application service and repository. A separate database or service requires an explicit migration, identity, consistency, backup, observability and rollback plan.
