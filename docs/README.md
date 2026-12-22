# Documentation

Index of tracked project documentation. In-code comments and READMEs stay the
source of truth for their area; these docs cover cross-cutting processes.

| Doc | What it covers |
| --- | --- |
| [AGENTS.md](../AGENTS.md) | Shared guide for all coding agents: commands, architecture, conventions, performance/legal rules |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | Contributor workflow, conventions, quality checks, CI |
| [CONTEXT.md](../CONTEXT.md) | Domain glossary and vocabulary |
| [DEPLOYMENT.md](../DEPLOYMENT.md) | Production topology, Render/Cloudflare/Neon setup, deploy and rollback steps |
| [SECURITY.md](../SECURITY.md) | Vulnerability reporting and scope |
| [ADDING-THEMES.md](../ADDING-THEMES.md) | Theme system guide |
| [docs/agents/README.md](agents/README.md) | Agent workflow, skills, templates, lessons registry |
| [docs/legal/README.md](legal/README.md) | Legal/privacy compliance system (KVKK/GDPR), register, inventories, runbook |
| [docs/runbooks/README.md](runbooks/README.md) | Operational runbook index and template |
| [docs/adr/](adr/) | Architecture decision records |
| [docs/adding-an-app.md](adding-an-app.md) | Adding a workspace app (e.g. future mobile) |
| [docs/design/](design/) | Design notes (e.g. recap story) |
| [docs/design-review/](design-review/) | Static design review pages |
| [docs/screenshots/](screenshots/) | README screenshots |

## Keeping docs healthy

- Prefer updating an existing doc over creating a new one; avoid duplicate sources
  of truth.
- New decisions that are hard to reverse, surprising or a real trade-off get an
  ADR in [`docs/adr/`](adr/) (next number, context/decision/consequences/
  alternatives).
- New operational procedures get a short runbook linked from
  [`docs/runbooks/README.md`](runbooks/README.md).
- `link-check.yml` runs lychee over Markdown docs on changes; `pnpm audit:agents`
  also checks the local links in the docs and runbook indexes.
