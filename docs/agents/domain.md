# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`CONTEXT.md`** at the repo root — the glossary (User, Profile, Media, Film, Series, Interaction, …). This is a single-context repo; there is no `CONTEXT-MAP.md`.
- **`docs/adr/`** — read ADRs that touch the area you're about to work in. Currently:
  - `0001-global-trending-on-interis.md` (superseded — the rail was removed; history only)
  - `0002-movie-as-canonical-naming-across-frontend-and-backend.md` (code-naming half superseded by 0003; the `/movies` URLs and `"movie"` values still stand)
  - `0003-films-and-tv-as-code-naming-wire-names-unchanged.md` — code says Film/Series/Tv (`modules/films`, `modules/tv`, `features/films`, `features/tv`, shared code in `media`); URLs, API paths, tables and JSON keep `movies`/`serials`
  - `0004-recap-story-as-an-immersive-route.md` — recap story is its own full-screen route
  - `0005-anti-slop-guardrails.md` — fast/type-aware lint gates and repo audits
  - `0006-pnpm-workspace-bun-runtime.md` — pnpm owns the workspace/installs; Bun stays runtime; hoisted node_modules for Expo/RN
  - `0007-shared-packages-contracts-theme-core.md` — apps depend on platform-neutral `packages/*` (contracts/theme/core); no shared web+mobile UI components
  - `0008-api-contract-versioning-and-mobile-stability.md` — app API evolves additively; contract tests + OpenAPI/JSON Schema; `/api/public/*` stays separate
  - `0009-auth-transports-cookies-web-bearer-native.md` — cookie sessions for web, Bearer tokens for native, one shared auth/session core
  - `0010-rate-limit-strategy-for-native-clients.md` — IP-keyed limits stay for now; explicit 429 envelope + `Retry-After` contract and client backoff/polling rules
  - `0011-legal-compliance-agent-system.md` — legal docs as typed data, compliance register/processors/storage inventories, legal skills and `audit:legal`
  - `0012-agentic-development-system.md` — issue→PR workflow skills, templates, lessons registry and `audit:agents`

The `/domain-modeling` skill updates these as terms or decisions get resolved. Record decisions as ADRs when they are made; don't create speculative context files or ADRs upfront.

## File structure

```
/
├── CONTEXT.md
├── docs/adr/
│   ├── 0001-global-trending-on-interis.md
│   ├── 0002-movie-as-canonical-naming-across-frontend-and-backend.md
│   ├── 0003-films-and-tv-as-code-naming-wire-names-unchanged.md
│   ├── 0004-recap-story-as-an-immersive-route.md
│   ├── 0005-anti-slop-guardrails.md
│   ├── 0006-pnpm-workspace-bun-runtime.md
│   ├── 0007-shared-packages-contracts-theme-core.md
│   ├── 0008-api-contract-versioning-and-mobile-stability.md
│   ├── 0009-auth-transports-cookies-web-bearer-native.md
│   └── 0010-rate-limit-strategy-for-native-clients.md
├── apps/
│   ├── api/
│   ├── web/
│   ├── docs/
│   ├── e2e/
│   └── mobile/        # future Expo/React Native app (see docs/adding-an-app.md)
├── packages/          # shared platform-neutral workspace packages
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `CONTEXT.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal — either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders) — but worth reopening because…_
