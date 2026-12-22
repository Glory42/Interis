---
name: pre-pr-review
description: Run a fresh-context, two-axis review (Standards and Spec) before opening or updating a PR in Interis, and write the head-bound PASS marker only when both axes pass. Use before every PR or push.
---

# Pre-PR review

Run this in a **fresh context** that did not write the diff: a native subagent
when available (Claude `Agent`, T3 Code `subagent`/`delegate_task`), otherwise
a separate headless fresh session. If neither exists, stop and report the
blocker — do not review your own diff and call it fresh.

## Axes (run independently, report separately, never rerank)

1. **Standards** — read `AGENTS.md`, `CONTRIBUTING.md`, `CONTEXT.md`,
   `docs/agents/domain.md`, `docs/agents/slop-detection.md`, the relevant app
   README, `docs/legal/README.md` when data is touched, and any ADRs/invariants.
   Check:
   - architecture/layer boundaries (`pnpm lint:arch`), max-lines limits,
     anti-slop rules, FK indexes, pagination, narrow invalidation, no GET writes,
     no polling (`refetchInterval`), no sequential independent awaits, no
     `useEffect` state-copying, route auth guards, `asyncHandler` wrapping;
   - test quality: transport-seam behavior tests (not mock-only assertions), red
     → green evidence, no skipped/focused tests, no weakened assertions, new
     behavior covered;
   - comments accurate and not restating code; no suppressors/debug/todo
     placeholders added;
   - docs/contracts/themes sync (`@interis/contracts` + contract tests +
     `pnpm contracts:sync`; ADRs for new decisions; READMEs/routes generated);
   - **legal/privacy hard stops:** new personal data/cookies/browser storage/
     processor/env key/upload/push/public exposure is reflected in
     `docs/legal/compliance-register.md`, `processors.json` /
     `storage-inventory.json` and the published legal documents, and
     `pnpm audit:legal` passes. If a legal fact is unknown, it must be in
     `docs/legal/open-questions.md` — never invented.
   Use the repo's standards, not generic preference; only flag concrete
   violations with a file:line and proof.
2. **Spec** — read the GitHub issue, parent epic/PRD, acceptance criteria and
   scope in/out (and linked ADRs/specs). Check missing or partial requirements,
   scope creep, wrong implementation/domain vocabulary, and unlinked
   follow-ups. Quote the acceptance criterion or requirement for each finding.

## Evidence rules

- Every finding needs `file:line` and proof: a failing test/repro/command output
  or the exact quoted criterion. Findings without proof go under `Dropped` and
  are not blockers.
- Do not edit files in review; do not run destructive commands. You may run
  read-only verification (`pnpm audit:repo`, targeted tests/lint) to confirm
  evidence.
- Return separate `## Standards` and `## Spec` sections with PASS/FAIL,
  findings and one-line totals. The author fixes findings, then re-runs both
  axes in a new fresh context.

## PR body and marker

When both axes pass, add to the PR body (or have the author add):

```markdown
## Pre-PR review

Standards: PASS — <one line>
Spec: PASS — <one line>

<!-- pre-pr-review: PASS sha=<40-char-head-sha> -->
```

The marker must match the current head commit (`git rev-parse HEAD`); any new
push invalidates it. Also verify before opening/updating the PR:

- issue link (`Fixes #N` / `Refs #N`), evidence from red→green, commands
  actually run, and anything red/skipped with a reason;
- UI changes include before/after evidence at 390px and 1280px, Markdown images
  only (no raw HTML `<img>`);
- legal/data section is `Not applicable` or names the register/docs files
  updated and `pnpm audit:legal` result;
- no secrets, tokens, real user PII or `.env` content in the diff or PR body;
- no bot/agent comments were posted on the issue/PR.
