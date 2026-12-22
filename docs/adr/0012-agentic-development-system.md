# Agentic development system

Interis is maintained by a solo developer using several coding agents (Claude
Code, OpenCode, Codex, T3 Code). Before this change, the repo had strong
deterministic guardrails (`AGENTS.md`, `CONTEXT.md`, ADRs, mirrored skills,
ESLint anti-slop rules, repo audits, CI) and a legal compliance system (ADR
0011), but no shared end-to-end workflow connecting an issue, implementation,
fresh-context review, PR evidence and durable lessons. Each agent session
improvised the process, reviewers were not independent, and recurring lessons
lived only in prose.

## Decision

Adopt a provider-agnostic agentic development workflow layered on the existing
Inters conventions and GitHub Issues:

- **Workflow skills** (mirrored `.claude/skills` → `.agents/skills`):
  - `work-ticket` — drives a GitHub issue end-to-end: read issue/epic/ADRs +
    domain vocabulary, TDD at a transport seam, implement, verify, run
    `legal-review` when personal data/cookies/processors/public exposure/legal
    copy is touched, run fresh-context `pre-pr-review`, open/update one PR with
    evidence and issue link. Stops only on real blockers (missing decision,
    secret, scope/dependency change, irreversible data risk, no fresh reviewer).
  - `pre-pr-review` — fresh-context two-axis review (Standards and Spec) with
    file:line + proof findings, no edits during review, and a head-bound
    `<!-- pre-pr-review: PASS sha=<head> -->` marker written to the PR body only
    when both axes pass. Any new commit invalidates it.
  - `spec-to-tickets` — converts settled PRDs/decisions into a GitHub epic plus
    tracer-bullet child issues with binary acceptance criteria, test seams,
    native blocking edges, labels and a data/legal checklist; shows the split
    before publishing.
  - `retro-lesson` — captures durable lessons at the highest level (design/API,
    then lint/tool/test, docs last) in `docs/agents/lessons.json`, requiring a
    real check/test reference as detection.
  - Existing repo skills (`add-theme`, `codebase-audit`, `codebase-cleanup`,
    `commit`, `performance-check`, `refactor-hunt`) and legal skills
    (`legal-audit`, `legal-review`, `legal-draft`) remain the specialist layer.
- **Tracked templates and docs:** `docs/agents/templates/{issue,epic-prd,pr-body,research-brief}.md`,
  `docs/agents/README.md`, `docs/README.md`, `docs/runbooks/README.md` +
  `_TEMPLATE.md`, updated `.github/pull_request_template.md` (evidence,
  verification commands including `pnpm audit:repo`, legal/privacy impact,
  pre-PR review marker, risk/runbook impact).
- **Lessons registry with deterministic check:** `docs/agents/lessons.json`
  seeded with existing repo lessons whose `detection` points at real checks or
  tests (`no-refetch-interval`, `query-audit`, `foreign-key-indexes` test,
  `route-mount-audit`, `env-audit`, `legal-audit`, `skills-sync`).
- **Agent audit:** `tools/agent-audit.ts` (`pnpm audit:agents`, included in
  `pnpm audit:repo` and CI tooling job) validates SKILL.md frontmatter, that every
  skill is documented in `AGENTS.md`/`CLAUDE.md`, required agent docs/templates/
  runbook files exist, lessons registry entries have unique IDs/required fields
  and existing detection paths, and local Markdown links in `docs/README.md`,
  `docs/agents/README.md` and `docs/runbooks/README.md` resolve.
- **Safety rules:** never read `.env`/secrets/real user PII; no bot/agent
  comments on issues/PRs (evidence goes in PR body); no force-push/merge to
  master unless explicitly asked; legal facts are never invented (use
  `docs/legal/open-questions.md`); UI changes carry 390px/1280px Markdown
  before/after evidence.
- **CI scope awareness:** `docs/runbooks/**` changes run docs + tooling (like
  `docs/legal/**`), so new runbooks are link-checked and guarded.

The PR-body marker is currently a workflow convention enforced by the
`pre-pr-review` skill and reviewed PRs; a deterministic CI PR-body gate is a
possible follow-up once the workflow is established.

## Consequences

- Agents follow one inspectable issue→PR process across providers; fresh-context
  review is explicit rather than self-review; lessons have executable detection
  instead of only prose in `AGENTS.md`.
- Every new skill/template/lesson has mechanical checks (`pnpm audit:agents`),
  and the audit runs in CI for any `apps/**`, `tools/**`, `.claude/**`,
  `.agents/**`, `docs/agents/**`, `docs/legal/**`, `docs/runbooks/**` change.
- Slight process overhead per task (ticket read, red test, fresh review, PR
  evidence), offset by fewer regressions and less ad-hoc prompting.
- GitHub Issues stays the tracker; no new external project-management or bot
  infrastructure is required.

## Alternatives considered

- **Copy Ka-Boom's full system verbatim** (Linear, MausBot fleet, artifact
  renderer, no-comments rule, copy-lint): depends on Linear/MausBot not used
  here, conflicts with Interis conventions (comments/SAFETY documentation,
  GitHub Issues) and would add process without infrastructure.
- **AGENTS.md prose only:** cheap but drifts, not verifiable, and does not make
  pre-PR review independent.
- **Mandatory CI PR-body gate immediately:** would block external/human PRs and
  existing workflows before the marker convention is established; defer until
  the convention proves useful.
