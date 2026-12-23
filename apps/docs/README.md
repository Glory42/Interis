# Interis Docs

Astro + Starlight documentation site for the Interis public API.

Public API base (production):

- `https://api.interis.gorkemkaryol.dev/api/public`

Intended deployment target:

- `https://docs.interis.gorkemkaryol.dev`

## Local development

```bash
pnpm install                      # from the repo root (installs all workspaces)
pnpm --filter @interis/docs dev   # or: cd apps/docs && pnpm run dev
```

Use pnpm for workspace commands/dependencies; never run `bun install`/`bunx`.

## Build

```bash
pnpm --filter @interis/docs build
```

## LLM files

- `public/llms.txt` is the curated, compact agent index served at `https://docs.interis.gorkemkaryol.dev/llms.txt`. Update it by hand alongside endpoint/reference changes.
- `public/llms-full.txt` is the full-text companion served at `https://docs.interis.gorkemkaryol.dev/llms-full.txt`. It is generated from `src/content/docs` by `scripts/generate-llms-full.ts`; `build` regenerates it, `pnpm --filter @interis/docs llms:check` verifies it is current, and `pnpm audit:repo` + the CI Docs Build job run that check.
- `apps/web/public/llms.txt` is the short product overview on the main domain; it points agents to these docs as the canonical source.

## Content structure

- `src/content/docs/index.md` -> Getting Started homepage
- `src/content/docs/api/` -> API overview + endpoint reference
- `src/content/docs/examples/` -> practical usage examples
- `src/content/docs/reference/` -> shared behavior notes (shapes, errors, limits, FAQ)
