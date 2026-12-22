## What and why

<!-- The problem, why this is the fix, and the issue link (Fixes #N / Refs #N). -->

## Changes

-

## Evidence

<!-- Failing -> passing test output, command results, or before/after evidence. -->

## Verification

- [ ] `pnpm typecheck && pnpm lint && pnpm lint:types && pnpm lint:arch && pnpm test && pnpm build`
- [ ] `pnpm audit:repo` (includes `skills:check`, theme/query/route/env/legal/agent audits)
- [ ] `pnpm contracts:check` (when API wire shapes changed; `pnpm contracts:sync` run)
- [ ] `pnpm --filter @interis/api test:coverage` (API changes; local Postgres, never Neon)
- [ ] `pnpm --filter @interis/e2e test:smoke` (route/UI flow changes)
- [ ] New behaviour is tested through the transport / rendered flow / tool test
- [ ] Anything red or skipped is listed here with the reason

## UI before/after

<!-- Required when apps/web UI/public assets change. Each changed screen:
390px and 1280px, Before and After, Markdown images only (no raw HTML). -->

## Risk and merge danger

- Blast radius:
- Migration or wire change (`pnpm contracts:sync` / drizzle migration):
- Dependency or env var change:
- Irreversible data impact:

## Legal / privacy impact

<!-- "Not applicable" or name the data/cookie/processor/legal change and the
updated files in docs/legal/ + pnpm audit:legal result. -->

## Pre-PR review

Standards:
Spec:

<!-- pre-pr-review: PASS sha=REPLACE_WITH_HEAD_SHA -->

## Infra / runbook impact

<!-- env keys, migrations, workflows, runbooks updated or "none". -->

Closes #
