# Agents

Shared agent layer for everyone working on Interis. It is provider-agnostic:
Claude Code, OpenCode, Codex and T3 Code read the same files.

| Path | What it is |
| --- | --- |
| `.claude/skills/` + `.agents/skills/` | Mirrored workflow skills — `work-ticket`, `spec-to-tickets`, `pre-pr-review`, `retro-lesson`, `legal-audit`, `legal-review`, `legal-draft`, `add-theme`, `codebase-audit`, `codebase-cleanup`, `commit`, `performance-check`, `refactor-hunt` |
| `docs/agents/templates/` | Issue, epic/PRD, PR body and research-brief templates |
| `docs/agents/lessons.json` | Durable lessons; every entry needs a real check or test reference |
| `docs/agents/issue-tracker.md` | GitHub Issues conventions (`gh` CLI, labels, sub-issues, blocking edges) |
| `docs/agents/triage-labels.md` | Canonical triage labels |
| `docs/agents/domain.md` | Domain docs / ADR reading order and file structure |
| `docs/agents/slop-detection.md` | Anti-slop coverage and where judgement is still needed |
| `docs/legal/README.md` | Legal/privacy compliance system (KVKK/GDPR register, docs, guard) |
| `docs/runbooks/README.md` | Operational runbook index and template |

## Workflow

```
GitHub issue → work-ticket → tests + implementation → verification
→ legal-review (when data changes) → fresh-context pre-pr-review
→ PR with evidence + head-bound marker → retro-lesson (when a lesson qualifies)
```

- **Start with the issue.** Read the issue, parent epic, blockers, `AGENTS.md`,
  `CONTEXT.md` and relevant ADRs before editing. Missing decision or legal fact
  = stop and ask/propose, don't invent.
- **TDD at a transport seam.** Write a failing API integration / rendered web /
  tool / contract test first, then implement. No placeholder/TODO, skipped tests,
  debug logs or weakened assertions.
- **Run the real gates.** Use `pnpm audit:repo` plus the app-specific checks
  listed in `AGENTS.md`/`CONTRIBUTING.md` (see `.github/workflows/test-suite.yml`
  for what CI runs). Record the commands actually run in the PR body.
- **Legal/privacy is part of definition of done.** Any personal-data, cookie/
  browser-storage, processor/env-key, upload, push, auth/moderation or public
  exposure change goes through `legal-review` and updates
  `docs/legal/compliance-register.md`, inventories and published documents in
  the same PR (`pnpm audit:legal` enforces the mechanics).
- **Fresh-context pre-PR review.** Use a subagent/separate session that did not
  write the diff; both Standards and Spec must PASS, then add the
  `<!-- pre-pr-review: PASS sha=<head> -->` marker to the PR body. Any new
  commit invalidates it. Never fake a review you did not run.
- **Lessons at the highest level.** When a repeated mistake/escaped bug needs a
  durable fix, add a check/test first and record it in `docs/agents/lessons.json`
  via `retro-lesson`; run `pnpm audit:agents`.
- **No secrets or PII.** Never read `.env`, tokens or production logs; never
  paste real user data, credentials or private screenshots into prompts, issues,
  commits or PRs. No bot/agent comments on issues/PRs; put evidence in the PR
  body.

## Deterministic checks

- `pnpm audit:agents` — validates skills (frontmatter + documented in
  `AGENTS.md`/`CLAUDE.md`), required agent docs/templates/runbook index, and
  `docs/agents/lessons.json` (every lesson has an existing check/test ref, plus
  local markdown link checks in the docs index/runbook index).
- `pnpm audit:legal` — legal docs/routes/footer/signup notice, placeholder ban,
  processor ↔ env-key parity, processor mentions, storage inventory vs actual
  web storage usage, register headings.
- `pnpm audit:repo` — runs all repo audits including both above; CI `tooling`
  job runs `bun test tools` and `pnpm audit:repo`.

When a repo convention changes, update `AGENTS.md` (and `CONTRIBUTING.md` if
contributor-facing), the relevant skill, and any template/check in the same
change. When you edit a skill, edit `.claude/skills/` and run `pnpm skills:sync`.
