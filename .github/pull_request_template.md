## Summary

<!-- What does this PR change, and why? -->

Closes #

## Type of change

- [ ] Bug fix
- [ ] New feature
- [ ] Refactor (no behavior change)
- [ ] Performance
- [ ] Docs / tooling / CI

## Screenshots

<!-- Before/after for UI changes. Check at least one dark and one light theme. Delete if not applicable. -->

## Database

- [ ] No schema change
- [ ] Schema change — migration generated with `pnpm --filter @interis/api exec drizzle-kit generate` and included

## Checklist

- [ ] `pnpm typecheck && pnpm lint && pnpm lint:types && pnpm lint:arch && pnpm test && pnpm build` passes from the repo root
- [ ] No `bun.lock` introduced — workspace dependencies stay on pnpm (`pnpm-lock.yaml`)
- [ ] New or changed API wire shapes update `@interis/contracts`, contract tests (`apps/api/tests/contract/`), and `pnpm contracts:sync` has been run
- [ ] New routes have the right auth guard (`requireAuth` / `requireAdmin` / public)
- [ ] New list endpoints are paginated, and mutations invalidate only the queries that changed
- [ ] GET handlers don't write to the DB; no new polling (`refetchInterval`) against DB-backed endpoints
- [ ] Environment variable changes are documented in `.env.example`
- [ ] Docs updated (`README.md`, `CONTRIBUTING.md`, `CLAUDE.md`, `CONTEXT.md`, ADRs) where relevant

## Notes for reviewers

<!-- Anything worth calling out: trade-offs, follow-ups, areas you're unsure about. -->
