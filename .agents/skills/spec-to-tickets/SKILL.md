---
name: spec-to-tickets
description: Turn a settled PRD, epic or decision into GitHub epic + child issues with binary acceptance criteria, test seams, blocking edges and legal/data checklists. Use after grilling or when a spec needs splitting into agent-ready tickets.
---

# Spec to tickets

Use after product/technical decisions are settled. Synthesize; do not
re-interview the user. Follow the repo's GitHub issue tracker conventions in
`docs/agents/issue-tracker.md` (`gh` CLI, labels, sub-issues, blocking edges).

## Before creating issues

- Read the PRD/decision, `CONTEXT.md`, relevant ADRs and existing open issues
  (`gh issue list --state open --json number,title,body,labels`). Do not
  duplicate an existing issue; link instead.
- Agree the **test seams** first: prefer existing seams — API HTTP route via
  integration test, web rendered flow with MSW, contract schema test, or Bun
  tool unit test. Ideal is one stable seam per slice; state the verification
  command/test path in each ticket.
- Split into **tracer-bullet vertical slices**: each child is demoable, complete
  across layers, sized for one fresh context, and has binary acceptance criteria
  and a verification expectation. Declare blocking edges with GitHub native
  dependencies (`gh issue create --parent <epic> --blocked-by <n>` or
  `gh issue edit <child> --add-blocked-by <blocker>`). Do not stack branches.
- Wide refactors use expand → migrate in batches → contract instead of vertical
  slices; put prefactor work first when it makes the change easy.
- No estimates, points, due-date promises, "future work" or debt language. If
  something is out of scope, create a separate linked issue and say why.
- Check whether the work triggers the legal/privacy checklist (personal data,
  cookies/browser storage, processors/env keys, uploads, push, auth, moderation,
  public exposure, legal copy). Include that section in the ticket, pointing to
  `docs/legal/README.md` / `legal-review`; unknown legal decisions become an
  explicit blocker (and an entry in `docs/legal/open-questions.md`), not an
  assumption.
- Use `.github/ISSUE_TEMPLATE` conventions for public bug/feature reports; for
  epics and agent-ready tickets use `docs/agents/templates/epic-prd.md` and
  `docs/agents/templates/issue.md`. Use `CONTEXT.md` vocabulary in titles and
  acceptance criteria.
- Labels: use existing repo labels (e.g. `epic`, `bug`, `feature`, `documentation`,
  `tooling`, `legal`, plus triage labels from `docs/agents/triage-labels.md`).
  Show the proposed epics/tickets/split to the user before publishing for a
  quick granularity/edges check.

## Publishing (after the user agrees)

1. Create the parent epic issue (`gh issue create --label epic ...`) or reuse the
   existing epic; put the PRD/summary and decisions in the body.
2. Create each child issue with the issue template body and binary acceptance
   criteria; attach with `--parent <epic>` and add blocking edges.
3. Link related issues/ADRs/resources and add labels; never paste secrets,
   `.env` content, production logs or real user PII into issues.
4. Report the created issue numbers/URLs and the dependency order.
