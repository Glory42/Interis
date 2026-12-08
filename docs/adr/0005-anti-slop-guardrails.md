# Anti-slop guardrails are lint rules, not review folklore

AI agents produce code that compiles, passes the happy-path tests, and still costs the next reader time: type assertions that launder evidence, promises that are never awaited, conditional spreads that hide an object's shape, and polling that quietly keeps a database awake. Review alone does not scale to that volume, and the patterns are specific enough to check mechanically.

The repo already had strict TypeScript (`strict`, `noUncheckedIndexedAccess`), `max-lines`, and the backend layer check. Those catch size and architecture, not low-evidence code. X's engineering write-up describes the missing layer: a custom "anti-slop" lint plugin plus a pre-commit/pre-push gate. This ADR records the smaller version of that idea for Interis.

## Decision

Two ESLint passes, split by cost.

**Fast syntax pass — `bun run lint`, lint-staged, CI.** A dependency-free repo-local plugin at `tools/eslint-plugin-interis/` adds:

- `no-chained-type-assertions` — rejects `as unknown as Foo`. A genuinely safe conversion needs a `// SAFETY: <why>` comment immediately above the statement, which keeps the exception visible in review.
- `no-any-assertion` — rejects `as any`, including lines that already disable `@typescript-eslint/no-explicit-any`.
- `no-conditional-empty-object-spread` — rejects `...(condition ? {} : { key })`. Plain `...(condition && { key })` remains allowed: it is idiomatic here and the key stays visible.
- `no-refetch-interval` — rejects React Query polling. A single poll kept Neon compute awake around the clock before (2026-10-21).
- `no-focused-tests` / `no-skipped-tests` — reject `.only` and `.skip`, which silently shrink the suite.
- `no-module-mocking` — rejects `vi.mock`, `jest.mock`, and Bun `mock.module` unless the file is in the app's explicit `allowFiles` list. The existing service seams are exempt; a new mock needs a deliberate entry.
- `no-raw-fetch` — rejects raw `fetch()` outside `apiRequest()` and the explicit streaming/upload/blob allowlist, so cookie handling, timeouts and error parsing stay in one place.
- `require-async-handler` — rejects route handlers that aren't wrapped in `asyncHandler()`. Express does not catch a rejected promise from an async handler, so the process would crash instead of reaching the error middleware.

The same pass also enables `@typescript-eslint/no-non-null-assertion` for `src`. Tests and `drizzle.config.ts` are exempt: fixture indexing does not need production's evidence standard.

**Type-aware pass — `bun run lint:types`, CI only.** `apps/*/eslint.typecheck.config.js` enables the rules that need the TypeScript program: no floating promises, no misused promises (async handlers passed to void props), no unnecessary type assertions, no awaited non-promises, and no object-literal assertions. It takes minutes because it builds the program, so it does not run on commit.

The two passes are wired into the API, web, and e2e packages' existing ESLint setup rather than a second linter. The plugin is vendored, not an npm dependency, so the team can change a rule without waiting for a release.

## What is deliberately not automated

- **`unknown` parameters.** Most of this repo's `unknown` parameters are boundary parsers (`theme`, query strings, TMDB payloads) where `unknown` is the correct input type. A blanket ban would push authors to lie about the input type. Parse at the boundary remains the rule.
- **Semantic performance and security slop.** N+1 queries, writes on GET, broad cache invalidation, auth coverage, and injection risks need graph, database, or intent context. They stay in the `performance-check`, `codebase-audit`, and review workflows. The foreign-key index coverage test is the first structural check; the `tools/` audits (route mounts, query invalidation, theme sync, env docs) extend that layer.
- **Test doubles.** Tests may keep chained and non-null assertions for minimal fixtures that only implement the fields under test; the rules are off for `tests/**`.
- **Module mocks and dictionary types.** Existing Bun `mock.module` and Vitest `vi.mock` tests are allowlisted; a new one fails unless its file is deliberately added. Refactoring every service to constructor injection would add more code than it removes. `Record<string, unknown>` is the honest type at JSON and route boundaries; internal query bags should become named types as they are touched, not under a blanket ban.

## Consequences

- New code cannot introduce the fast patterns or the type-aware promise/assertion patterns. The violations that existed when the gate landed were fixed, not baselined.
- A `SAFETY:` comment records an invariant; it does not prove one. Review still has to read it.
- The type-aware pass adds a few minutes to each CI job. That is the price of checking evidence instead of syntax.
- Rules live in this repo and are expected to change as the codebase does. Adding a rule means adding a failing fixture in the PR description or test, not just a config line.
