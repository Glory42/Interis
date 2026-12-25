# Runbooks

Operational and process runbooks for Interis. Keep them short, current and
actionable; link instead of duplicating long deployment/security docs.

| Runbook | Covers |
| --- | --- |
| [Deploy and rollback](../../DEPLOYMENT.md) | Production topology (Cloudflare Pages, Render, Neon, R2), deploy flow, env vars, rollback |
| [Security reporting](../../SECURITY.md) | How vulnerabilities are reported privately and what is in scope |
| [Data subject requests and breaches](../legal/runbook-data-requests.md) | KVKK/GDPR requests, identity verification, response templates, breach steps |
| [Issue tracker and wayfinding](../agents/issue-tracker.md) | GitHub Issues workflow (`gh` CLI, labels, epics, blocking edges) |
| [Domain docs and ADRs](../agents/domain.md) | Reading order and ADR process |
| [Legal compliance system](../legal/README.md) | Compliance register, published legal docs, processor/storage inventories, audit guard |
| [Media translation overlay backfill](media-translations.md) | Local script and audited admin endpoint for populating `media_translation` overlays |

## Adding a runbook

1. Copy [`_TEMPLATE.md`](_TEMPLATE.md) to `docs/runbooks/<slug>.md`.
2. Fill it with verified facts and commands (never secrets or real user data).
3. Link it in the table above and mention it from the relevant PR/skill.
4. Update `docs/README.md` if it is a major new area.
