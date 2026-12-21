# Detecting slop beyond the lint gate

The fast and type-aware ESLint passes cover patterns that can be recognized from one file's syntax or types. Everything else needs a different detector. This is the ladder, from cheapest/most deterministic to most judgment-heavy.

## Coverage boundary

The code gate covers `apps/api`, `apps/web`, and `apps/e2e`. `apps/docs` is prose and Astro components: `astro check` already covers its TypeScript/config, and if docs formatting matters, use `markdownlint-cli2` for that, not these rules. ESLint should not pretend to judge prose.

## 1. Deterministic syntax and types — already in the repo

- `pnpm lint`: the rules in `tools/eslint-plugin-interis/` plus the normal ESLint config. Runs on commit (lint-staged) and in CI.
- `pnpm lint:types`: floating/misused promises, unnecessary assertions, object-literal assertions. CI only because it builds the TypeScript program.
- `pnpm lint:arch`: backend layer boundaries.

If a pattern can be stated as "this AST shape is wrong", it belongs here.

## 2. Structural checks — repository shape, not one file

These need the import graph, the route table, the database catalog, or the schema.

| Check | Signal | Suggested tool |
| --- | --- | --- |
| Import cycles | A imports B imports A | `dependency-cruiser` or a small DFS in `architecture-check.ts` |
| Cross-feature internals | `features/a` imports `features/b/components` or `pages` | `dependency-cruiser` rules, or the existing `no-restricted-imports` pattern |
| Orphan routes | A `*.routes.ts` file not mounted in `register-routes.ts` | Inventory test (the `codebase-audit` checklist, automated) |
| Unregistered entities | An entity not exported from `entities.ts` | Inventory test |
| Public API docs | A `/api/public/*` route without a docs page | Inventory test |
| Missing FK indexes | A foreign-key column with no leading index | Integration test against `pg_constraint` + `pg_index` |
| Schema drift | Entity columns with no migration | `drizzle-kit generate` check in CI |

These are good CI gates because they are binary and do not depend on taste.

## 3. External scanners — security and dependency risk

| Check | Tool | Notes |
| --- | --- | --- |
| Injection, XSS, SSRF, unsafe redirects | Semgrep (`p/nodejs`, `p/expressjs`, `p/react`, `p/secrets`) | Run in CI; keep a reviewed baseline for existing findings |
| Secrets in the working tree/history | `gitleaks` | Pre-commit or CI |
| Vulnerable dependencies | `pnpm audit --prod` | CI; start report-only if the tree is currently red |
| Hardcoded credentials / risky APIs | Core ESLint `no-eval`, `no-new-func`, `no-script-url`; custom rule for `dangerouslySetInnerHTML`, `sql.raw` with interpolation | Fast rules for the precise cases |

## 4. Behavior tests — the performance and auth rules that lint cannot see

Some of the highest-cost slop in this repo is behavioral:

- **N+1 queries.** A rule can flag a `db.select()` inside a `map`/`for` body, but it cannot know whether the loop is over three rows or three hundred. A custom AST rule is a useful warning; the real fix is a batch query (`inArray`) and a query-count test for the hot path.
- **Writes on GET.** A static rule cannot follow the controller → service → repository chain. An integration test that snapshots row counts before/after public GET requests can.
- **Unbounded lists.** Call each list endpoint without a limit and assert the response is bounded by the server default.
- **Broad cache invalidation.** Key factories make this cross-file. Add a test that asserts the root `.all` key is never passed directly to `invalidateQueries`, or review it in the performance checklist.
- **Route auth coverage.** Hit every registered route without a session and assert 401/403, with an explicit allowlist for public routes.
- **GET route coverage.** A route inventory test that every `*.routes.ts` handler is wrapped in `asyncHandler()`.

These tests are slower than lint, so they belong in CI, not pre-commit.

## 5. Test quality — the tests themselves are code

- `eslint-plugin-vitest`: `expect-expect`, `no-conditional-expect`, `no-standalone-expect`, `no-focused-tests`, `no-disabled-tests`, `prefer-strict-equal`. These catch the obvious "test does not assert anything" cases.
- A custom rule for Bun tests: every `test`/`it` callback must contain at least one `expect` (with an allowance for type tests).
- A mock-only heuristic: if every assertion in a test is `expect(vi.mocked(...)).toHaveBeenCalled...`, warn. Review decides whether the test is testing behavior or the mock.
- **Mutation testing** (`@stryker-mutator/core` + the Vitest runner) on auth, media-interactions and the feed. This is the only mechanical measure of whether tests assert behavior. Run it nightly, not on every PR.

Coverage percentage is a weak signal here; it rewards mock-heavy tests.

## 6. Judgment — architecture fit, wrong abstractions, lying comments

No reliable deterministic detector exists for:

- a helper that is only used once and adds nothing;
- an abstraction that solves a problem the codebase already solved elsewhere;
- a comment that restates the next line or is no longer true;
- defensive checks for inputs that cannot occur;
- a function whose name (`data`, `result`, `temp`) hides what it does.

Use the existing `performance-check`, `codebase-audit` and `refactor-hunt` skills on the diff, or a short LLM review prompt:

1. Can every new function be explained in one sentence, and is it called?
2. Does this duplicate an existing helper in `apps/api/src/commons` or `apps/web/src/lib`?
3. Are errors swallowed, or only logged where the caller cannot see them?
4. Does a GET write, a loop query, or a list return an unbounded result?
5. Does the test assert behavior, or just that a mock was called?
6. Is the new column indexed, the new route authed, the new public route documented?

Treat the answers as review comments, not build failures.

## Adopting a noisy rule without stopping the team

ESLint 9 bulk suppressions are the baseline mechanism:

```bash
# from the repo root; pick the app you are linting
pnpm --filter @interis/api exec eslint --suppress-all   # write the current findings to eslint-suppressions.json
pnpm --filter @interis/api exec eslint --prune-suppressions   # drop entries that no longer occur
```

Commit the suppressions file, gate the rule as `error`, and remove suppressions as the cleanup lands. This blocks new violations without pretending the legacy ones are fixed.

## Accepted residue in this repo

- **Module mocks.** Bun `mock.module` and Vitest `vi.mock` in unit tests are deliberate service seams. The existing files are allowlisted and a new mock fails lint; refactoring every service to constructor injection would add more code than it removes. Revisit an individual test if all of its assertions are mock-call assertions.
- **`Record<string, unknown>`.** Keep it at JSON and route boundaries. Replace internal query bags with named types when the file is already being changed. A blanket rule would push authors to narrower, less honest types.

## What not to do

- Do not hard-block metrics like function length or duplication on day one; baseline them and ratchet.
- Do not enable a rule that produces hundreds of false positives; it will be disabled inline and stop meaning anything.
- Do not treat a passing scan as correctness. Type checking, tests, and review still carry the real guarantees.
- Do not use an LLM as a gate. Use it to find candidates; keep the deterministic gate for what can be proven.
