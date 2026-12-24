# AGENTS.md

Shared guidance for AI coding agents working in this repository. Codex reads this file directly; Claude Code reads it through the `@AGENTS.md` import at the top of [`CLAUDE.md`](CLAUDE.md). Both must stay consistent with each other — treat this file as the single source of truth and put only tool-specific notes in `CLAUDE.md`.

## What this project is

Interis is a social movie journal app (Letterboxd-inspired). Users log watches, write reviews, follow each other, browse a movie/serial archive, and maintain public profiles with lists, likes, and watchlists. External widgets are served via a public API (`/api/public/*`).

## Workspace and package management

This is a **pnpm workspace monorepo** with one root `pnpm-lock.yaml`; the npm scripts/tools are invoked from the repo root or with `pnpm --filter <package>`.

- **Never run `bun install`, `bun add`, or `bunx`** — they create a competing `bun.lock`/`node_modules` layout. Use `pnpm install`, `pnpm add --filter <package>`, and `pnpm exec <tool>`.
- **Bun is the runtime/test runner, not the package manager**: API scripts (`bun test`, `bun run --watch`), hooks, and repo tools in `tools/` execute with Bun; pnpm owns workspace linking and dependencies.
- Workspace packages: `apps/api` (`@interis/api`), `apps/web` (`@interis/web`), `apps/e2e` (`@interis/e2e`), `apps/docs` (`@interis/docs`); `packages/*` is reserved for shared workspace packages.
- `pnpm-workspace.yaml` sets `nodeLinker: hoisted` (flat `node_modules`) for Expo/React Native compatibility, catalogs shared dependency versions, and allowlists native build scripts/permissions. Shared Node/pnpm versions are pinned by `.nvmrc` and root `packageManager`.
- Dependency rules: apps can depend on `packages/*` via `workspace:*`, but **apps must never import another app**; `packages/*` must stay platform-neutral (no DOM, Node, or Bun APIs). Do not add a shared web+mobile UI component package — share contracts/theme/pure logic instead; the future `apps/mobile` is Expo/React Native and owns its UI layer.

## Commands

### Backend (run from repo root; or `cd apps/api` and use `pnpm run <script>`)
```bash
pnpm install         # from repo root once; installs all workspace projects
# docker compose up postgres db-proxy   — local DB for dev + tests (never use Neon)
pnpm --filter @interis/api dev          # watch mode dev server (port 5000)
pnpm --filter @interis/api typecheck    # tsc --noEmit
pnpm --filter @interis/api lint         # fast ESLint pass (incl. anti-slop rules, 380-line max per file)
pnpm --filter @interis/api lint:types   # type-aware anti-slop pass (CI; builds the TS program)
pnpm --filter @interis/api test         # all tests (needs DIRECT_DATABASE_URL → local Postgres)
pnpm --filter @interis/api test:coverage # all tests + src line-coverage floor (same as CI)
pnpm --filter @interis/api test:integration   # integration tests only (also test:contract, test:unit)
pnpm --filter @interis/api lint:arch    # architecture layer check (see constraints below)
pnpm --filter @interis/api exec drizzle-kit generate  # generate migration after schema change
pnpm --filter @interis/api db:migrate:local # apply migrations to local Postgres
pnpm --filter @interis/api db:seed:local    # seed realistic local demo data (local Postgres only)
pnpm --filter @interis/api exec drizzle-kit migrate   # apply migrations to Neon (prod / Render pre-deploy only)
pnpm --filter @interis/api test:db:reset      # reset test DB (TEST_DB_ALLOW_RESET=1 for a non-"test"-named local DB)
```

### Frontend (run from repo root)
```bash
pnpm --filter @interis/web dev          # Vite dev server (port 5173, proxies /api to :5000)
pnpm --filter @interis/web typecheck    # tsr generate + tsc -b
pnpm --filter @interis/web lint         # fast ESLint pass (incl. anti-slop rules)
pnpm --filter @interis/web lint:types   # type-aware anti-slop pass (CI; builds the TS program)
pnpm --filter @interis/web test         # Vitest run
pnpm --filter @interis/web build        # tsr generate + tsc -b + vite build
pnpm --filter @interis/web routes:generate  # regenerate TanStack Router route tree (required after adding/renaming routes)
```

### E2E (run from repo root)
```bash
pnpm --filter @interis/e2e test:smoke   # Playwright smoke tests
pnpm --filter @interis/e2e typecheck    # tsc --noEmit
pnpm --filter @interis/e2e lint         # fast ESLint pass (incl. anti-slop rules)
pnpm --filter @interis/e2e lint:types   # type-aware anti-slop pass
```

### Repo tooling (run from the repo root)
```bash
pnpm skills:sync    # mirror .claude/skills -> .agents/skills
pnpm skills:check   # verify both skill trees match byte-for-byte
pnpm themes:sync    # regenerate web theme CSS + public registry from @interis/theme
pnpm contracts:sync # regenerate packages/contracts/openapi.json
pnpm contracts:check # verify generated OpenAPI artifact is current
pnpm audit:themes   # theme package data + generated CSS/registry parity
pnpm audit:queries  # React Query invalidation keys
pnpm audit:routes   # every *.routes.ts is mounted in register-routes.ts
pnpm audit:env      # env schema vs apps/api/.env.example
pnpm audit:legal    # legal docs/routes/footer, processors, storage inventory, register
pnpm audit:agents   # agent skills/docs/templates/lessons registry + index links
pnpm audit:repo     # all of the above
```
The tools live in `tools/` (run via Bun) and are read-only except `skills:sync`. See
[`tools/README.md`](tools/README.md).

## Environment

`apps/api/.env` (see `apps/api/.env.example`):
```
DATABASE_URL=postgres://interis:interis@localhost:5432/interis        # dev, via local proxy
DIRECT_DATABASE_URL=postgres://interis:interis@localhost:5432/interis # tests + migrations, direct
USE_LOCAL_DB_PROXY=true
JWT_ACCESS_SECRET=
TMDB_ACCESS_TOKEN=Bearer <token>
CORS_ORIGIN=http://localhost:5173,http://localhost:4173
PORT=5000
TZ=UTC   # driver reads naive timestamps back in the process TZ
# Optional: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL
# Optional, have defaults: NODE_ENV, JWT_ACCESS_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS, AUTH_ACCESS_COOKIE_NAME, AUTH_REFRESH_COOKIE_NAME, TRUST_PROXY
```

**Local dev and the test suite must run against a local Postgres, never Neon** —
running them against Neon drains the Free plan's 5 GB/month network-transfer
quota (2026-09-08 incident). Bring the DB up with `docker compose up postgres
db-proxy`. `db.ts` throws in `NODE_ENV=test` if `DIRECT_DATABASE_URL` is unset
or points at a `*.neon.tech` host. Neon is production-only, configured in
Render's env vars. Apply schema locally with `pnpm --filter @interis/api db:migrate:local`
(plain `drizzle-kit migrate` forces the Neon driver and won't hit local PG).

`apps/web/.env`:
```
VITE_API_PROXY_TARGET=http://localhost:5000
VITE_API_BASE_URL=
```

### Local development workflow

Day-to-day host setup (keeps Postgres/proxy in Docker, runs API + web on host):

```bash
docker compose up -d postgres db-proxy
pnpm --filter @interis/api db:migrate:local
pnpm db:seed:local   # alias for pnpm --filter @interis/api db:seed:local
pnpm dev             # API :5000 + web :5173
```

- **Seeds:** `apps/api/scripts/seed-local/` holds a modular, rerunnable local
  seed suite (entry `scripts/seed-local.ts`, orchestrated by `run.ts`; see
  `apps/api/scripts/seed-local/README.md`). It deletes/recreates its
  deterministic seed accounts and any `@seed.interis.local` accounts (preserving
  other local users) and upserts 20 films + 8 series with synthetic TMDB ids
  (`88000001+` / `89000001+`), so
  most seeded flows work with Docker’s placeholder TMDB token. It refuses Neon
  and non-local hosts.
- **Demo login:** all seed accounts use password `interis-demo`; recovery
  question answer is `interis`; onboarding is already complete. `demo` is the
  fullest showcase profile, `siteadmin` (`admin@seed.interis.local`) is admin.
  Full account list is in `apps/api/scripts/seed-local/README.md`.
- **Docker full stack:** `docker compose up` runs everything; seed with
  `docker compose exec api bun run scripts/seed-local.ts`.
- **Tests and resets:** API tests write randomized fixtures to the local
  `DIRECT_DATABASE_URL` DB and do not wipe seeds. `test:db:reset` truncates all
  tables (guarded; requires `TEST_DB_ALLOW_RESET=1` for DBs not named like
  `test`) — rerun `db:migrate:local` and `db:seed:local` afterwards. After any
  schema change, generate the migration, `db:migrate:local`, and rerun the seed
  if fixtures need to cover new tables/columns. Never point dev, seeds, or
  tests at Neon.
- **Extending the seed:** add data/builders under `scripts/seed-local/` and
  wire them from `run.ts`; keep files under the 380-line lint cap and match
  `activity-recorder.service.ts` metadata shapes. If a feature is demo-visible,
  add a seed fixture so local dev showcases it.

## Architecture

### Request flow
```
Browser → Vite dev server (proxies /api) → Express 5 on Bun (port 5000)
                                                 ↓
                    helmet → CORS → blockCrawlers → rate limiters → trusted-origin check
                                                 ↓
                                    In-house auth (JWT access + refresh cookies)
                                                 ↓
                                   controller → service → repository
                                                 ↓
              Drizzle ORM → Neon PostgreSQL (prod) / local Postgres (dev + tests)
                                                 ↓
                                       TMDB API (on-demand + cached locally)
```

### Backend module structure

Every domain under `src/modules/<module>/` follows this exact layout:

```
<module>.routes.ts      # express.Router(), each handler wrapped in asyncHandler() — mounted onto the main app in register-routes.ts
<module>.controller.ts  # Static class — HTTP in/out, input validation, calls service only
<module>.service.ts     # Static facade — delegates to sub-services
<module>.entity.ts      # Drizzle pgTable definition
dto/                    # Zod schemas for request params/body/query
repositories/           # Static classes — direct Drizzle queries, no business logic
services/               # Business logic sub-services (often split read/write)
helpers/                # Pure utility functions
types/                  # Local TypeScript types
constants/              # Magic values / enums
```

**Layer rules enforced by `pnpm lint:arch`:**
- Controllers must not import repositories directly (must go through service)
- Repositories must not import services or controllers
- Services must not import controllers
- DTOs must not import services, repositories, or controllers

**Enforced by `pnpm lint` (ESLint):**
- No single backend file over 380 lines (applies repo-wide under `src/`, the frontend's `max-lines` rule caps files at 330)
- Repo-local anti-slop rules from `tools/eslint-plugin-interis/`: no chained type assertions (`as unknown as Foo`), no `as any`, no conditional empty-object spreads (`...(cond ? {} : {key})`), no `refetchInterval` polling, no focused/skipped tests, no new module mocks outside the per-app `allowFiles` list, no raw `fetch()` outside the api client's allowlist, and no route handler that isn't wrapped in `asyncHandler()`. These run on every commit via lint-staged and in CI.
- `@typescript-eslint/no-non-null-assertion` for `src` (tests and `drizzle.config.ts` are exempt).
- A chained assertion that is genuinely safe needs a `// SAFETY: <why>` comment immediately above the statement (see `db.ts` and `render-share-card.ts`). The comment is an audit trail, not an escape hatch for guesses.

**Enforced by `pnpm lint:types` (type-aware, CI only):**
- No floating promises, misused promises, unnecessary type assertions, or awaited non-promises.
- No object-literal type assertions (`{ ... } as Foo`; use a typed const or `satisfies`).
- This pass builds the TypeScript program, so it takes minutes — keep it in CI, not the pre-commit hook.

**Auth:** one session core, two transports (ADR 0009). Web uses httpOnly access/refresh cookies through `AuthController` (`setAuthCookies`, transparent cookie refresh in `requireAuth`); native clients use explicit token endpoints under `/api/auth/token/*` (`sign-up/email`, `sign-in/email`, `refresh`, `sign-out` — JSON token pair + user) and send `Authorization: Bearer <accessToken>`. `getAccessTokenFromHeaders()` reads Bearer first, then the access cookie; Bearer requests never fall back to cookie refresh, and native refresh goes through `AuthService.refreshNativeSession()` (same rotation/reuse detection, suspension check). `requireAuth` sets `req.user`/`req.session` for both. For optional auth use `resolveViewerUserIdFromHeaders()` from `commons/auth/session-resolver.helper.ts`; it supports both transports. Any auth cookie or `Authorization` header makes a response `private, no-store` (`cache-control.helper.ts`). Admin-only routes use `requireAdmin`.

**Native/mobile clients:** native `fetch` sends no browser `Origin`, so originless Bearer mutations are allowed while cookie mutations still require a trusted Origin; Expo Web dev (`http://localhost:8081`) must be added to `CORS_ORIGIN` for local browser testing. Rate limits remain IP-keyed for now (ADR 0010); 429 responses use the shared `{ error: { message, code: "TOO_MANY_REQUESTS", ... } }` envelope plus `Retry-After`/`RateLimit-*` headers — clients back off, single-flight refresh tokens, and refetch on focus/foreground instead of background polling (push + focus, not timers).

**Error handling:** every route handler must be wrapped in `asyncHandler()` (`commons/utils/asyncHandler.ts`) so a thrown error reaches the global error-handling middleware at the end of `src/index.ts` instead of crashing the process — Express doesn't catch rejected promises from async handlers on its own. Use `sendBadRequest()` and friends from `commons/http/validation-response.helper.ts` for validation failures.

**Database entities** are exported in FK-dependency order from `src/infrastructure/database/entities.ts` — add new entities there in the correct position. The `drizzle.config.ts` points at this single file as the schema source.

**TMDB:** movie/serial data is fetched on demand and cached locally in the DB — never bulk imported. Always use the TMDB client from `infrastructure/tmdb`.

**Activity feed:** creating lists, following users, logging diary entries, and other social actions produce rows in the `activity` table (see `social.entity.ts` for the `activityTypeEnum`).

### Frontend structure

```
src/
├── routes/                     # TanStack Router file-based routes
│   └── profile/$username/      # Profile sub-routes (diary, reviews, lists, liked, watchlist, watching, stats)
├── features/<feature>/
│   ├── api.ts                  # fetch calls — use apiRequest(), validate with Zod
│   ├── hooks/use<Feature>.ts   # React Query hooks + query key factories
│   ├── components/             # Feature-scoped UI
│   └── pages/                  # Page-level components wired to routes
├── components/ui/              # Shared Radix/shadcn primitives
├── lib/
│   ├── api-client.ts           # apiRequest<T>() — handles auth cookies, timeouts, error parsing
│   ├── query-client.ts         # QueryClient config
│   └── router/auth-guards.ts   # requireAuthenticatedUser / requireGuestUser / requireAdminUser
└── types/api.ts                # Shared Zod schemas + inferred TS types
```

**Routing:** file-based with TanStack Router. Always run `pnpm --filter @interis/web routes:generate` after adding/renaming route files. Use `beforeLoad` for auth guards, `loader` for prefetch, `validateSearch` for query params.

**API calls:** use `apiRequest<TResponse>()` from `@/lib/api-client`, not raw `fetch`. Validate responses with Zod. Credentials (cookies) are included automatically.

**Query keys:** export a `<feature>Keys` factory object from each hooks file. Invalidate by key prefix on mutations.

**Modals:** use the project's custom modal pattern (not Radix Dialog) — controlled `isOpen` boolean, backdrop `div` with `theme-modal-overlay fixed inset-0 z-140 bg-background/70 backdrop-blur-sm`, content in `theme-modal-panel` with `animate-fade-up`. See `ReviewEditDialog.tsx` as reference.

**Styling:** Tailwind CSS v4. Use `cn()` from `@/lib/utils` for conditional classes. Adhere to the theme token system — use the role tokens (`--fg`, `--muted-foreground`, `--line`, `--film`, `--series`, …), the `shell-*` and `surface` classes, `text-muted-foreground`, `text-foreground`, `border-border/*` etc. rather than hardcoded colors.

## Key domain notes

- **Diary entries and reviews are separate models.** A diary entry (watch log) can optionally have a review; reviews can also exist standalone.
- **Lists** (`apps/api/src/modules/lists/`, mounted at `/api/lists`) hold Films and Series: each `list_entry` has an `itemType` plus a nullable `movieId` or `tvSeriesId` FK, a `position` and an optional note (max 500 items per list). Lists can be ranked/public and liked (`list_like`). Frontend lives in `features/lists/` and the profile list pages.
- **Films and TV:** code says Film/Series/Tv (`modules/films`, `modules/tv`, `features/films`, `features/tv`); URLs, API paths, tables and JSON keep `movies`/`serials`/`movie`/`tv` (see ADR 0003). TV series are `tvSeries` in the DB (`tv_series` table). Anything both use goes in `media`.
- **Interactions** (liked, watchlisted, watched, rating) are one row per user+title, updated in place: `movie_interaction` for Films, `serial_interaction` for Series (plus `serial_season_interaction` / `serial_episode_interaction`). Shared logic lives in `modules/media-interactions`.
- **Ratings** are 0.5–10 in half steps (the 10-rocket scale), validated in each DTO.
- **API wire contract**: `@interis/contracts` (`packages/contracts/src/`) is the single Zod source of truth for the app-facing HTTP wire contract (request/response schemas, errors, pagination, auth token pair, profiles/media/diary/reviews/lists/feed/interactions/notifications/uploads) consumed by API, web and future mobile. On any wire-shape change, update the contract schema, contract tests (`apps/api/tests/contract/`), and run `pnpm contracts:sync` to regenerate `packages/contracts/openapi.json` (for non-TS clients); `pnpm contracts:check` verifies it is current. Follow the additive evolution policy in ADR 0008 and never put Drizzle entities or server-only code in the package.
- **Theme system:** themes are full-stack — `@interis/theme` (`packages/theme/src/`) is the single source of truth for IDs, metadata and token values. Backend and web registry consume it; `pnpm themes:sync` generates `apps/web/src/theme-tokens.css` and `apps/web/public/theme-registry.js` (never edit generated files by hand); `pnpm audit:themes` catches drift. See `ADDING-THEMES.md` for the complete guide.
- **Shared pure logic:** `@interis/core` (`packages/core/src/`) holds platform-neutral pure rules with two real consumers (link-preview copy and card paths, profile social links, Year in Review rules, Interaction transitions). Keep it free of DOM, Node, Bun, database or UI code; wire shapes stay in `@interis/contracts`.
- **Public API** (`/api/public/*`) uses open CORS and is intended for external widgets — keep these routes read-only and unauthenticated.
- **Legal & privacy system:** published legal docs live as typed data in `apps/web/src/features/legal/documents/` (controller in `controller.ts`, registry/routes in `registry.ts` + `routes/legal/`), linked from the footer and shown at signup via `LegalConsentNotice`. The source of truth for data flows, legal bases, processors, retention and gaps is `docs/legal/compliance-register.md`, with `processors.json` (processor ↔ env keys) and `storage-inventory.json` (cookies/browser storage) checked by `pnpm audit:legal`. Any change that adds personal data, a third-party service/env key, a cookie/storage key, upload/push/auth/moderation data or a user-rights flow must update the register + affected legal docs/inventories in the same change; use the `legal-review` skill (and `legal-audit` / `legal-draft`) and record unresolved legal decisions in `docs/legal/open-questions.md`. See [`docs/legal/README.md`](docs/legal/README.md). These are engineering-maintained drafts, not legal advice.

## Performance guidelines

Apply these to every new feature, not just when something is already slow — they reflect real regressions found and fixed in this codebase.

- **Query invalidation:** never invalidate a whole top-level key (`["movies"]`, `["feed"]`) after a mutation — it silently refetches every unrelated query in that namespace (search, archive, other detail pages). Invalidate only the specific keys that actually change. See the narrow-invalidation pattern in `useInteractions.ts`/`features/tv/hooks/tv/use-series-mutations.ts`.
- **No background polling:** never add `refetchInterval` (or any timer) that hits a DB-backed endpoint. Neon suspends compute only after 5 idle minutes, so any poll shorter than that keeps compute awake 24/7 from a single open tab — a 60s unread-count poll exhausted the Free plan's compute hours (2026-10-21). Refetch on window focus, mount, or mutation instead.
- **Crawlers stay off the API:** `blockCrawlers` (`commons/middlewares/blockCrawlers.ts`) refuses crawler and spoofed-browser requests before any DB work; only `/api/users/:username/**` is crawlable. Bots crawling the TMDB mirror pages kept Neon awake ~82% of the time (2026-11-03). Widen `CRAWLABLE_PATH_PATTERN` only deliberately, for bounded content.
- **No DB writes from read paths:** GET handlers must not insert cache rows — use `FilmsCacheService.findForRead` / `TvCacheService.findForRead` (returns an unsaved row with `id = UNSAVED_MEDIA_ID` for uncached titles), and keep `findOrCreate` for write paths (log, review, list, interaction). Otherwise every crawler page view grows the DB.
- **External API calls:** reads from TMDB (or any third-party API) that don't change per-request must go through a cache, not hit the network on every request. Use `createCachedTmdbFetcher` (`infrastructure/tmdb/tmdb-cache.helper.ts`) for new TMDB reads keyed by an id.
- **Independent async work:** run independent `await`s via `Promise.all`, never sequentially. Only chain awaits when one genuinely depends on the previous result.
- **N+1 queries:** never loop over rows firing one query per row. Collect the needed ids first, batch-fetch with a single `inArray(...)` query, build a `Map` for O(1) lookup, then do a synchronous pass to assemble results. See `buildFeedFallbackMediaContext` in `social-feed-context.helper.ts` for the pattern.
- **Pagination:** any list endpoint tied to user-generated content (feed, likes, watchlist, reviews, lists) must be bounded and paginated from day one — never return a whole collection. Apply a default limit server-side even when the client omits one. Prefer cursor/keyset pagination (`WHERE (createdAt, id) < cursor`) for feeds that grow continuously; offset/limit is fine for simpler bounded lists.
- **Indexes:** any new table with a column used in `WHERE`/`JOIN` (`userId`, `movieId`, other FK columns) needs an explicit `index()` in the entity definition — the PK alone doesn't cover it. See `diary.entity.ts` or `social.entity.ts` for the pattern. `apps/api/tests/integration/schema/foreign-key-indexes.test.ts` fails on a new FK without a leading index, unless it has a documented exemption in that file.
- **Frontend state sync:** don't use `useEffect` + `setState` to copy a prop or query result into local state — it costs an extra render/commit and is easy to get subtly wrong. Either derive the value during render (track a `prevValue` and adjust state inline, no effect) or force a remount with `key={id}` so state initializes fresh. Reserve `useEffect` for real side effects (DOM/window listeners, timers, non-React APIs).
- **List rendering:** wrap grid/list item components in `React.memo` when they render inside a `.map()` on a page that also holds unrelated local state (open menus, filters, tabs) — otherwise every item re-renders on every unrelated state change.

## Adding a new backend module

1. Create `src/modules/<module>/` with entity, routes, controller, service, repository, dto files. `<module>.routes.ts` creates an `express.Router()`, wrapping each handler in `asyncHandler()`.
2. Export the entity from `src/infrastructure/database/entities.ts` in FK order.
3. Run `pnpm --filter @interis/api exec drizzle-kit generate && pnpm --filter @interis/api db:migrate:local` (local Postgres; `drizzle-kit migrate` is Neon/prod only).
4. Mount the module's router in `src/infrastructure/routing/register-routes.ts`.
5. Run `pnpm lint:arch` to verify layer boundaries.
6. If the domain should appear in local dev data, add fixtures in
   `apps/api/scripts/seed-local/` (see its README) and rerun `pnpm db:seed:local`.

## Adding a new frontend feature

1. Create `src/features/<feature>/` with `api.ts` and `hooks/`.
2. Add route file(s) under `src/routes/`.
3. Run `pnpm --filter @interis/web routes:generate`.
4. Add Zod schemas to `src/types/api.ts` if the type is shared across features.
5. If the feature is demo-visible, add local seed fixtures (see
   `apps/api/scripts/seed-local/README.md`) so `pnpm db:seed:local` shows it.

## Agent skills

Repo skills live in two mirrored locations: `.claude/skills/` (read by Claude Code and OpenCode) and `.agents/skills/` (read by Codex). Codex does not read `.claude/skills`, and Claude Code does not read `.agents/skills`, so **the two copies must stay byte-identical**. Edit `.claude/skills/`, run `pnpm skills:sync`, and let `pnpm skills:check` (also in CI) verify the result.

Available skills: `add-theme`, `codebase-audit`, `codebase-cleanup`, `commit`, `legal-audit`, `legal-draft`, `legal-review`, `performance-check`, `pre-pr-review`, `refactor-hunt`, `retro-lesson`, `spec-to-tickets`, `work-ticket`. Invoke them by name (Claude Code: `/commit`; Codex: `/skills` or `$commit`), or let the agent pick one implicitly from its description.

### Agent workflow

The shared issue-to-PR workflow and templates live in [`docs/agents/README.md`](docs/agents/README.md): `work-ticket` drives a GitHub issue end-to-end, `pre-pr-review` runs a fresh-context Standards/Spec review and writes a head-bound PASS marker, `spec-to-tickets` splits a settled PRD into GitHub epic/child issues, and `retro-lesson` records durable lessons with a check/test in `docs/agents/lessons.json`. Never read `.env`/secrets or paste real user PII into prompts, issues or PRs; no bot/agent comments on issues/PRs (put evidence in the PR body). `pnpm audit:agents` verifies skill frontmatter/lists, agent docs/templates/runbooks and lessons detection refs; run `pnpm audit:repo` before a PR.

### Issue tracker

Issues live in GitHub Issues (`Glory42/Interis`), using the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout — root `CONTEXT.md` + `docs/adr/`. See `docs/agents/domain.md`.

### Mobile app (future Expo/React Native)

- Lives at `apps/mobile` as `@interis/mobile`; consume `@interis/contracts` and `@interis/theme` via `workspace:*`; never import from web/api internals; own React Native UI (no shared UI component package).
- Auth: native Bearer token endpoints (`/api/auth/token/*`), SecureStore storage, single-flight explicit refresh; never move web cookies/tokens to browser storage or duplicate auth core (ADR 0009).
- Native requests have no `Origin`; Expo Web dev (`http://localhost:8081`) needs `CORS_ORIGIN` in dev. Handle 429 `{ error: { message, code: "TOO_MANY_REQUESTS" } }` + `Retry-After`; no background interval polling (push + foreground/focus refetch).
- Use root pnpm workspace only — never `bun install`/`bunx`; see [`docs/adding-an-app.md`](docs/adding-an-app.md) for Metro/EAS/local-dev/CI notes.
