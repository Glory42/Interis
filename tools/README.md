# Repo tools

Cross-cutting checks that don't belong to one app's ESLint config. Plain
TypeScript run by Bun; none of these add a dependency.

| Tool | Command | Checks |
| --- | --- | --- |
| `skills-sync.ts` | `bun run skills:sync` / `bun run skills:check` | Mirrors `.claude/skills` into `.agents/skills`, or verifies the trees match byte-for-byte |
| `theme-audit.ts` | `bun run audit:themes` | Backend ids, web ids, the public registry, CSS blocks, rename/legacy maps, token parity, preview swatches |
| `query-audit.ts` | `bun run audit:queries` | React Query invalidation calls use a query key, and don't inline a literal key |
| `route-mount-audit.ts` | `bun run audit:routes` | Every `*.routes.ts` is imported by `register-routes.ts`, and every import is used |
| `env-audit.ts` | `bun run audit:env` | Every key the API reads is documented in `apps/api/.env.example`, with no stale keys |
| `eslint-plugin-interis/` | `bun run lint` in each app | Repo-local syntax rules; see its [README](./eslint-plugin-interis/README.md) |

Run everything with:

```bash
bun run audit:repo
```

The audits are read-only. They fail with a file and line (or source name) and
leave fixes to you; `skills:sync` is the only command that writes, and it only
mirrors the skill tree.

Keep the ESLint plugin dependency-free so it can load inside all three apps'
existing ESLint setups. Standalone tools use Bun and Node built-ins only; if a
check needs the TypeScript AST, add it as an ESLint rule instead of adding a
parser dependency here.
