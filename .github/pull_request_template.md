## What and why

<!-- The problem, why this is the fix, and the issue link (Fixes #N / Refs #N). -->

## Changes

-

## Evidence

<!-- Failing -> passing test output, command results, or before/after evidence. -->

## Verification

- [ ] `pnpm typecheck && pnpm lint && pnpm lint:types && pnpm lint:arch && pnpm test && pnpm build` (run relevant scopes)
- [ ] `pnpm audit:repo` (includes skills, agents, legal, env, route, query, theme audits)
- [ ] `pnpm contracts:check` (wire changes; `pnpm contracts:sync` run)
- [ ] `pnpm --filter @interis/api test:coverage` (API changes; local Postgres, never Neon)
- [ ] `pnpm --filter @interis/e2e test:smoke` (route/UI flow changes)
- [ ] New behaviour is tested through the transport / rendered flow / tool test
- [ ] Anything red or skipped is listed here with the reason

## UI before/after

<!-- Required when apps/web UI/public assets change. Each changed screen:
390px and 1280px, Before and After, Markdown images only (no raw HTML). -->

## Database

- [ ] No schema change
- [ ] Schema change — migration generated with `pnpm --filter @interis/api exec drizzle-kit generate` and included

## Risk and merge danger

- Blast radius:
- Migration or wire change:
- Dependency or env var change:
- Irreversible data impact:

## Legal / privacy impact

<!-- "Not applicable" or name the data/cookie/processor/legal change and updated
files in docs/legal/ + pnpm audit:legal result. -->

## Pre-PR review

Standards:
Spec:

<!-- pre-pr-review: PASS sha=REPLACE_WITH_HEAD_SHA -->

## Infra / runbook impact

<!-- env keys, migrations, workflows, runbooks updated or "none". -->

## Checklist

- [ ] No `bun.lock` introduced — workspace dependencies stay on pnpm (`pnpm-lock.yaml`)
- [ ] New or changed API wire shapes update `@interis/contracts`, contract tests (`apps/api/tests/contract/`), and `pnpm contracts:sync` has been run
- [ ] New routes have the right auth guard (`requireAuth` / `requireAdmin` / public) and `asyncHandler()` wrapping
- [ ] New list endpoints are paginated, and mutations invalidate only the queries that changed
- [ ] GET handlers don't write to the DB; no new polling (`refetchInterval`) against DB-backed endpoints
- [ ] Environment variable changes are documented in `.env.example` (and classified in `docs/legal/processors.json` if external)
- [ ] Personal-data, cookie/browser-storage, processor or legal-copy changes updated `docs/legal/` and `pnpm audit:legal` passes
- [ ] Docs updated (`README.md`, `CONTRIBUTING.md`, `CLAUDE.md`, `CONTEXT.md`, `docs/`, ADRs) where relevant

## Notes for reviewers

<!-- Anything worth calling out: trade-offs, follow-ups, areas you're unsure of. -->
