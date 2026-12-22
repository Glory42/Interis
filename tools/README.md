# Repo tools

Cross-cutting checks that don't belong to one app's ESLint config. Plain
TypeScript run by Bun; none of these add a dependency.

| Tool | Command | Checks |
| --- | --- | --- |
| `skills-sync.ts` | `pnpm skills:sync` / `pnpm skills:check` | Mirrors `.claude/skills` into `.agents/skills`, or verifies the trees match byte-for-byte |
| `theme-sync.ts` | `pnpm themes:sync` | Regenerates `apps/web/src/theme-tokens.css` and `apps/web/public/theme-registry.js` from `@interis/theme` |
| `theme-audit.ts` | `pnpm audit:themes` | Validates `@interis/theme` IDs/metadata/tokens and verifies generated CSS/public registry are in sync |
| `query-audit.ts` | `pnpm audit:queries` | React Query invalidation calls use a query key, and don't inline a literal key |
| `route-mount-audit.ts` | `pnpm audit:routes` | Every `*.routes.ts` is imported by `register-routes.ts`, and every import is used |
| `env-audit.ts` | `pnpm audit:env` | Every key the API reads is documented in `apps/api/.env.example`, with no stale keys |
| `legal-audit.ts` | `pnpm audit:legal` | Legal docs/routes/footer/signup notice, placeholder ban, processor ↔ env-key parity, processor mentions, cookie/web-storage inventory vs actual usage, compliance register sections |
| `agent-audit.ts` | `pnpm audit:agents` | Skill frontmatter + documented skill lists in AGENTS/CLAUDE, agent docs/templates/runbooks, lessons registry detection refs, local links in index docs |
| `ci-changes.ts` | `bun test tools` / `bun run tools/ci-changes.ts --base … --head …` | Classifies changed paths into API/web/e2e/docs/tooling/mobile scopes for the PR test workflow (fail-safe to all scopes on root/unknown changes) |
| `eslint-plugin-interis/` | `pnpm lint` in each app | Repo-local syntax rules; see its [README](./eslint-plugin-interis/README.md) |

Run everything with:

```bash
pnpm audit:repo
```

The audits are read-only. They fail with a file and line (or source name) and
leave fixes to you; `skills:sync` mirrors the skill tree, and `themes:sync`
regenerates the web theme artifacts from `packages/theme`. Both are the only
commands that write.

Keep the ESLint plugin dependency-free so it can load inside all three apps'
existing ESLint setups. Standalone tools use Bun and Node built-ins only; if a
check needs the TypeScript AST, add it as an ESLint rule instead of adding a
parser dependency here.
