---
name: work-ticket
description: Drive a GitHub issue end-to-end to a PR without pausing between stages — read the spec, write a failing test, implement, verify, run legal/privacy checks, fresh-context pre-PR review, and open a PR with evidence. Use when the user gives an issue number/URL (e.g. #123) or asks to implement a ticket/issue.
---

# Work a ticket (drive mode)

Run this workflow as one uninterrupted drive from a GitHub issue to a pull
request. Do not ask for approval between stages. Stop only on a real blocker:
missing product/legal decision, a secret or credential you cannot obtain, a new
dependency or scope change, irreversible data risk, unresolved conflict, a red
gate you cannot fix, or no fresh-context reviewer available for the pre-PR
review.

## 1. Read and validate the ticket

- Fetch the issue with comments using the repo's tracker conventions
  (`docs/agents/issue-tracker.md`):
  `gh issue view <number> --comments` or
  `gh issue view <number> --json number,title,body,labels,comments,parent,subIssues,blockedBy`.
- Read the parent epic/PRD, blocking issues and linked ADRs/specs. Check the
  issue has an outcome, scope in/out, binary acceptance criteria and context.
  If a required decision is missing, stop and report it with a proposed answer —
  never invent product or legal decisions.
- Before exploring code, read `AGENTS.md`, `CONTEXT.md` (use its exact domain
  vocabulary), `docs/agents/domain.md`, the relevant app README and the ADRs
  that touch the area.
- **Do not read `.env` files, tokens, secrets, production logs or real user PII.**
  Never paste them into prompts, issues, commits, tests or PRs.
- **Legal/privacy trigger:** if the work touches personal data fields/entities,
  cookies or browser storage, a new processor/SDK/API/env key, uploads, push,
  auth/session, moderation/reports/admin data, public profiles/public API or
  legal copy, run the `legal-review` skill during implementation. Stop for an
  owner/lawyer decision when the open questions list has no answer (for example
  a new cross-border transfer or legal basis). Do not invent compliance claims.

## 2. Prepare the workspace

- Use the harness's worktree if it provides one (T3 Code/Claude Code/Codex
  worktrees); otherwise create a branch from `master` in the current checkout
  (`feat/<slug>`, `fix/<slug>`, `chore/<slug>`). Never create sibling worktrees,
  never `git stash` unrelated changes, never force-push, never edit files
  unrelated to the ticket.
- If the working tree already has uncommitted changes from someone else, leave
  them alone and warn the user if they conflict with the ticket.
- Follow `AGENTS.md`: pnpm owns workspace dependencies (never `bun install`/
  `bunx`), Bun runs API tests/scripts/tools, no `bun.lock`, shared code in
  `packages/*`, apps never import another app.

## 3. TDD and implementation

- Find the nearest existing tests and the highest stable transport seam:
  API integration test through HTTP (`apps/api/tests/integration/...`), web
  rendered flow (`@testing-library/react` + MSW), contract test, or deterministic
  tool unit test (`bun test tools`). For UI-only changes, follow existing
  component test patterns.
- Write the failing test first, run it and record the red output. Then implement
  the smallest complete change that makes it green.
- Respect the guardrails: ESLint anti-slop rules (no `as any`/chained assertions
  without a `// SAFETY:` comment, no raw `fetch` outside allowed files, no
  `refetchInterval`, no focused/skipped tests, no new module mocks outside the
  allowlist, every route handler in `asyncHandler`), architecture layers
  (`pnpm lint:arch`), max-lines limits, FK indexes, bounded/paginated lists,
  narrow query invalidation, no DB writes on GET, no sequential independent
  awaits, no `useEffect` state-copying.
- Add no placeholder/TODO/FIXME/debug logging or suppressors. Do not weaken or
  delete tests to make a gate pass; fix the cause.
- Database changes: update the entity + `entities.ts` FK order, run
  `pnpm --filter @interis/api exec drizzle-kit generate`, include the migration.
- Wire/contract changes: update `@interis/contracts`, contract tests, and run
  `pnpm contracts:sync`; public API docs go in `apps/docs`.
- Theme changes: follow `ADDING-THEMES.md` and `pnpm themes:sync`.
- Routes: run `pnpm --filter @interis/web routes:generate` after adding/renaming
  route files.

## 4. Verify and document

Run targeted tests while iterating, then the full loop for the touched scopes
from the repo root:

```bash
pnpm audit:repo
```

- API changes: `pnpm --filter @interis/api typecheck`, `lint`, `lint:types`,
  `lint:arch`, `test` (local Postgres via `docker compose up postgres db-proxy`;
  never Neon), and `bun test tools` if tooling changed. Add `test:coverage` if
  the project expects the coverage floor.
- Web changes: `pnpm --filter @interis/web typecheck`, `lint`, `lint:types`,
  `test`, `build`.
- E2E: `pnpm --filter @interis/e2e typecheck`, `lint`, `lint:types`, and
  `test:smoke` (or `test`) when flows/routes/UI change.
- Contracts: `pnpm contracts:check`; themes: `pnpm audit:themes`.
- Legal/privacy changes: update `docs/legal/compliance-register.md`,
  `processors.json`/`storage-inventory.json` and affected legal documents in the
  same change; run `pnpm audit:legal`.
- Docs: update affected READMEs, `AGENTS.md`/`CONTRIBUTING.md` only when a
  convention changed, `CONTEXT.md` for new domain terms, `docs/adr/` for a new
  decision that is hard to reverse/surprising, `docs/runbooks/README.md` when an
  operational procedure changes. Check Markdown links.
- Record in the PR body the exact commands actually run and anything red or
  skipped with the reason. Never claim a check you did not run.

## 5. Fresh-context pre-PR review

- Run the `pre-pr-review` skill in a fresh context that did not write the diff
  (native subagent when available, e.g. Claude `Agent` / T3 Code `subagent` or
  `delegate_task`; otherwise a separate fresh session). If no fresh reviewer is
  available, stop and report the blocker instead of faking the pass marker.
- Fix findings and re-run both axes until Standards and Spec both PASS. Only
  then add the `## Pre-PR review` section and head-bound marker
  `<!-- pre-pr-review: PASS sha=<40-char-head-sha> -->` to the PR body with the
  exact current head SHA. Any new commit invalidates the marker.

## 6. PR and tracker update

- Push the branch and open or update one PR using
  `.github/pull_request_template.md` / `docs/agents/templates/pr-body.md`:
  what & why, changes, evidence (red→green), verification, UI before/after at
  390px and 1280px for UI changes (Markdown images only; no raw HTML), risk and
  merge danger, legal/data impact (link register/docs if touched), infrastructure
  or runbook impact, pre-PR review section with marker, and issue link
  (`Fixes #N` or `Refs #N`).
- Do not add bot/agent comments to the issue or PR; put evidence in the PR body
  and update the issue with a normal status only when asked/appropriate. Never
  merge, tag or push to `master` unless explicitly asked.
- Report the final state: issue/PR link, head SHA, commands actually run,
  any red/skipped checks, and any blocker that stopped the drive.
