# Backend (API)

Express 5 + TypeScript API for Interis.

## What this service does

- Authentication/session handling (in-house: JWT access + rotating refresh tokens, argon2id via `Bun.password`)
- Film, TV series, and people data orchestration (TMDB + local cache)
- Diary logging, reviews, comments, likes, follows, lists, posts
- Social feed, notifications, profile APIs, and title search
- Moderation (block/mute), content reports, and an admin console API
- Diary CSV export and import
- Signed uploads for avatars (Cloudflare R2)
- Public widget endpoints under `https://api.interis.gorkemkaryol.dev/api/public/*`

## Stack

| Layer | Tech |
| --- | --- |
| Runtime | Bun |
| Framework | Express 5 |
| Database | PostgreSQL (Neon in prod, local Postgres for dev/tests) |
| ORM | Drizzle ORM |
| Auth | In-house (JWT via `jose` + `Bun.password`) |
| Validation | Zod |
| Logging | Pino |
| Security | helmet, express-rate-limit |
| Storage | Cloudflare R2 (S3-compatible) |

## Getting started

Local Postgres (with the Neon HTTP proxy for dev) runs in Docker; the API can
run either on the host with Bun or in the Compose `api` container.

### Run the API on the host (recommended while developing)

From the repo root:

```bash
pnpm install
cp apps/api/.env.example apps/api/.env   # set JWT_ACCESS_SECRET (32+ chars); any non-empty TMDB token is fine for seeds
docker compose up -d postgres db-proxy
pnpm --filter @interis/api db:migrate:local
pnpm --filter @interis/api db:seed:local
pnpm --filter @interis/api dev
```

Start the web app too with `pnpm --filter @interis/web dev` (or run both with
`pnpm dev` from the repo root). Default API port is `5000` unless `PORT` is
set. Use pnpm for workspace commands/dependencies; never run `bun install` or
`bunx` (Bun is the API runtime and test runner).

### Run the full stack in Docker

```bash
docker compose up
# in another terminal, fill the local DB with demo data:
docker compose exec api bun run scripts/seed-local.ts
```

The API container runs migrations automatically through its entrypoint
(`scripts/docker-migrate.ts`). See
[`scripts/seed-local/README.md`](scripts/seed-local/README.md) for the seed
suite details.

## Environment variables

Create `apps/api/.env` (see [`.env.example`](.env.example)). Dev and tests run
against a **local Postgres, never Neon** — `docker compose up postgres db-proxy`
from the repo root brings it up. Neon is production-only (Render env vars).

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string — local for dev (`postgres://interis:interis@localhost:5432/interis`); app queries go through the local proxy in dev |
| `DIRECT_DATABASE_URL` | yes | Direct wire-protocol URL for tests, migrations and `db:seed:local`; `db.ts` throws in `NODE_ENV=test` if it's unset or a `*.neon.tech` host, and the seed script refuses Neon/non-local hosts |
| `USE_LOCAL_DB_PROXY` | dev | `true` routes the neon-http driver through the local proxy on `:4444` |
| `JWT_ACCESS_SECRET` | yes | 32+ chars, signs/verifies access tokens |
| `TMDB_ACCESS_TOKEN` | yes | Raw TMDB API read access token (the client adds the `Bearer ` prefix). A placeholder is enough to use the seeded catalog; use a real token for search, trending, archive and uncached titles |
| `CORS_ORIGIN` | prod | Trusted frontend origin(s), comma-separated; defaults to `http://localhost:5173` + `http://127.0.0.1:5173`. Add `http://localhost:8081` for Expo Web dev origin testing; native apps send no Origin. |
| `PORT` | no | Express port (default `5000`) |
| `NODE_ENV` | no | `development` / `production` / `test` (default `development`) |
| `TZ` | dev | `UTC` — the driver reads naive timestamps back in the process TZ |
| `JWT_ACCESS_TTL_SECONDS`, `REFRESH_TOKEN_TTL_SECONDS` | no | Token lifetimes (default 15 min / 30 days) |
| `AUTH_ACCESS_COOKIE_NAME`, `AUTH_REFRESH_COOKIE_NAME` | no | Cookie names (default `interis_access_token` / `interis_refresh_token`) |
| `R2_ACCOUNT_ID` | uploads only | Cloudflare R2 account id |
| `R2_ACCESS_KEY_ID` | uploads only | R2 access key id |
| `R2_SECRET_ACCESS_KEY` | uploads only | R2 secret key |
| `R2_BUCKET_NAME` | uploads only | R2 bucket name |
| `R2_PUBLIC_URL` | uploads only | Public base URL for uploaded assets |

## Scripts

Run from the repo root via `pnpm --filter @interis/api <script>` (or `cd apps/api && pnpm run <script>`):

```bash
pnpm --filter @interis/api dev            # watch mode (Bun)
pnpm --filter @interis/api start          # single run (Bun)
pnpm --filter @interis/api test           # bun test suite
pnpm --filter @interis/api test:integration  # integration tests (needs local Postgres)
pnpm --filter @interis/api test:contract     # contract tests
pnpm --filter @interis/api test:unit         # unit tests
pnpm --filter @interis/api test:coverage     # all tests + src line-coverage floor (CI)
pnpm --filter @interis/api db:migrate:local  # apply migrations to local Postgres (scripts/docker-migrate.ts)
pnpm --filter @interis/api db:seed:local     # seed realistic local demo data (local Postgres only)
pnpm --filter @interis/api db:backfill:translations  # local-only Turkish overlay backfill
pnpm --filter @interis/api test:db:reset     # truncate tables (guarded)
pnpm --filter @interis/api typecheck     # type check
pnpm --filter @interis/api lint          # ESLint (incl. 380-line max per file)
pnpm --filter @interis/api lint:types    # type-aware ESLint (CI; builds TS program)
pnpm --filter @interis/api lint:arch     # architecture guard rails
```

## Database and migrations

- Drizzle config: `drizzle.config.ts`
- Entities export: `src/infrastructure/database/entities.ts`
- SQL migrations: `drizzle/`

Common Drizzle commands:

```bash
pnpm --filter @interis/api exec drizzle-kit generate   # generate migration from schema changes
pnpm --filter @interis/api db:migrate:local            # apply migrations to local Postgres (DIRECT_DATABASE_URL)
pnpm --filter @interis/api db:seed:local               # fill local Postgres with demo accounts and content
pnpm --filter @interis/api exec drizzle-kit migrate    # apply migrations to Neon — prod / Render pre-deploy only
```

`db:seed:local` refuses Neon and non-local hosts, is safe to rerun, and seeds
the catalog plus seven accounts (`demo`, `elif`, `mert`, `zeynep`, `can`,
`selin`, `siteadmin`; password `interis-demo`; recovery answer `interis`). See
[`scripts/seed-local/README.md`](scripts/seed-local/README.md) for the
module layout and how to extend it. Run it inside Docker with
`docker compose exec api bun run scripts/seed-local.ts`, or from the repo root
with `pnpm db:seed:local`.

Already-cached titles get Turkish overlays on their next write path, on admin
`refresh-oldest`, or through the admin backfill endpoint
`POST /api/admin/cache/backfill-translations` (`{ "kind": "movie" | "serial",
"limit"?: 1..25 }`, admin-only, audited). `GET /api/admin/cache` reports
coverage under `translations`. Locally, `pnpm db:backfill:translations` scans
the cached catalog directly (it uses the same local-only host guard and only
writes `media_translation` rows; production must use the admin endpoint). See
[`docs/runbooks/media-translations.md`](../../docs/runbooks/media-translations.md).

### Local seed data

The local seed suite gives a fresh database a full, realistic dataset without
requiring a real TMDB token:

- **Accounts:** 7 profiles (`demo` is the main showcase account; `siteadmin`
  has admin access), all with completed onboarding, recovery questions,
  favorite genres, socials, themes and top picks, plus watch goals on most
  accounts.
- **Catalog:** 20 films + 8 series seeded directly into `movie` /
  `tv_series` with synthetic TMDB ids (`88000001+`, `89000001+`) and poster
  paths where available.
- **Translations:** deterministic Turkish overlays for 9 seeded titles (6 films
  + 3 series), while `perfect-days` and `severance` stay deliberately
  untranslated to exercise the English fallback notice.
- **Content & social:** film/series logs, tags/notes, attached and standalone
  reviews, season/episode progress and reviews, likes, watchlists, lists
  (ranked/unranked, public/private, mixed film+series, collaborators),
  follows, posts, comments, notifications and activity-feed rows.
- **Safe and idempotent:** it deletes and recreates its deterministic seed
  accounts and any accounts under `@seed.interis.local` (cascading their
  content/sessions, including seed accounts whose email was edited), leaving
  other local accounts alone and upserting catalog rows. Rerun it after
  resetting or changing fixtures.
- **Tests:** integration tests write randomized fixtures to the same local
  Postgres and do not truncate existing data, so seeded accounts survive a
  normal test run. `test:db:reset` truncates every table (and needs
  `TEST_DB_ALLOW_RESET=1` unless the DB name looks like a test DB); rerun
  `db:migrate:local` and `db:seed:local` afterwards. Never point dev, tests or
  the seed script at Neon.

### Changing the schema locally

1. Edit/create the Drizzle entity and export it from
   `src/infrastructure/database/entities.ts` in FK order.
2. Generate the SQL migration:
   `pnpm --filter @interis/api exec drizzle-kit generate`
3. Apply it locally: `pnpm --filter @interis/api db:migrate:local`
4. If the change affects seeded data, update the matching module under
   `scripts/seed-local/` and rerun `pnpm --filter @interis/api db:seed:local`.
5. Add/update the foreign-key index test and integration coverage; see
   [`CONTRIBUTING.md`](../../CONTRIBUTING.md#database-workflow).

`pnpm --filter @interis/api exec drizzle-kit migrate` targets Neon (production
pre-deploy only) and must not be used against your local database.

## Project structure

```text
apps/api/
├── drizzle/                        # SQL migrations
├── drizzle.config.ts
├── scripts/
│   ├── architecture-check.ts       # layering checks
│   ├── docker-migrate.ts           # apply migrations to local Postgres over pg
│   ├── seed-local.ts               # local demo-data entrypoint (env guard + DB connection)
│   ├── seed-local/                 # modular catalog/account/content/social seed suite
│   ├── backfill-auth-credentials.ts
│   ├── backfill-translations.ts    # local-only media_translation overlay backfill
│   └── test-db-reset.ts            # guarded DB truncate helper
├── tests/                          # bun:test suites
│   ├── integration/                # real Express server + local Postgres
│   ├── contract/                   # response-shape contracts
│   ├── unit/
│   └── support/                    # test server, DB helpers, factories
└── src/
    ├── index.ts                    # createApp(): middleware stack + server bootstrap
    ├── types/                      # Express Request augmentation
    ├── commons/                    # shared middleware/helpers
    │   ├── auth/                   # session resolution from headers, suspension check
    │   ├── constants/, errors/, helpers/  # AppError, pagination helpers, etc.
    │   ├── http/                   # validation response helpers, crawler detection
    │   ├── middlewares/            # requireAuth, requireAdmin, blockCrawlers, rateLimiters,
    │   │                           # requireTrustedOriginForMutations, helmet, securityHeaders
    │   ├── utils/                  # asyncHandler, logger
    │   └── validation/             # shared Zod schemas (tmdbId, isoDate, pagination)
    ├── infrastructure/
    │   ├── cache/                  # in-memory TTL cache helper
    │   ├── config/                 # env validation, trusted origins
    │   ├── database/               # db client, local proxy, auth + entity exports
    │   ├── r2/                     # upload signing/deletion helpers
    │   ├── routing/                # register-routes.ts (mounts every module router)
    │   └── tmdb/                   # TMDB client + DTO parsers
    └── modules/
        ├── admin/                  # Admin console: users, content, media, cache, audit log
        ├── auth/                   # Sign-up/in/out, sessions, password reset, security question
        ├── data-transfer/          # Diary CSV export + import
        ├── diary/                  # Film watch log CRUD
        ├── films/                  # Film search, detail, archive, trending (/api/movies)
        ├── interactions/           # Per-film like/watchlist/rating state
        ├── lists/                  # User-curated lists of films and series
        ├── media/                  # Code shared by films and TV
        ├── media-interactions/     # Shared interaction helpers/repository
        ├── moderation/             # Block / mute
        ├── notifications/          # Notification inbox
        ├── people/                 # Director/actor pages
        ├── posts/                  # Short posts with comments/likes
        ├── public/                 # Rate-limited widget endpoints
        ├── reports/                # Content reports + admin triage
        ├── reviews/                # Reviews with comments/likes
        ├── search/                 # Cross-media title search
        ├── social/                 # Feed + follow graph
        ├── tv/                     # TV search, detail, archive, logs, season/episode tracking (/api/serials)
        ├── uploads/                # Signed R2 upload flow
        ├── users/                  # Profile, account, theme management
        └── viewer-status/          # Viewer's per-title status for cards
```

## API surface

| Prefix | Auth | Purpose |
| --- | --- | --- |
| `/api/health` | public | Health check |
| `/api/auth/*` | mixed | In-house auth: sign-up/in/out, password reset, change password/email, delete account, security question. Native clients use the token variants under `/api/auth/token/*` (sign-up/sign-in/refresh/sign-out) returning Bearer token pairs |
| `/api/movies/*` | public | Film search, detail, archive, logs, reviews, trending |
| `/api/serials/*` | mixed | TV search, detail, archive, trending; logs, interactions, season/episode tracking and reviews (auth) |
| `/api/people/*` | public | Director/actor pages + credits |
| `/api/search` | public | Film + TV title search (TMDB) |
| `/api/viewer-status` | optional | Viewer's watched/rating/like/watchlist state for up to 60 titles |
| `/api/diary` | required | Private film diary CRUD |
| `/api/users/*` | mixed | Profile + account + tab endpoints |
| `/api/reviews/*` | mixed | Review CRUD, comments, likes |
| `/api/posts/*` | mixed | Post CRUD, comments, likes |
| `/api/lists/*` | mixed | List CRUD, items, reorder, likes |
| `/api/social/*` | mixed | Feed, follow graph, activity likes |
| `/api/interactions/:tmdbId` | required | Per-film interaction state |
| `/api/moderation/*` | required | Block / mute |
| `/api/notifications/*` | required | Notification list, unread count, mark read |
| `/api/reports/*` | required | Submit reports; triage endpoints are admin-only |
| `/api/data/*` | required | Diary CSV export / import |
| `/api/uploads/*` | required | Signed upload request/confirm |
| `/api/admin/*` | admin | Admin console |
| `/api/public/:username/*` | public | Rate-limited public profile, activity, and collection data |

Public API base (production): `https://api.interis.gorkemkaryol.dev/api/public`

App wire contract: `@interis/contracts` (`packages/contracts/src/`); the generated OpenAPI 3.1 document for mobile/other clients is `packages/contracts/openapi.json` (`pnpm contracts:sync` to regenerate, `pnpm contracts:check` in CI).

## Native/mobile client notes

- **CORS/origins:** native Expo/React Native requests have no browser `Origin`; Bearer-authenticated mutations pass `requireTrustedOriginForMutations` and CORS. Expo Web/dev-server browser testing (`http://localhost:8081`) needs that origin added to `CORS_ORIGIN` in dev (comma-separated); untrusted cookie-authenticated browser mutations stay rejected.
- **Rate limits:** IP-keyed today (ADR 0010): 300 API requests/min, 60 mutation requests/min, 30 auth requests/min. A 429 returns the shared error envelope with code `TOO_MANY_REQUESTS` and `Retry-After` (plus `RateLimit-*` headers); mobile clients should honor `Retry-After`, avoid tight loops, and single-flight token refresh.
- **Refresh/polling:** native clients refresh access tokens explicitly via `POST /api/auth/token/refresh`; use push notifications and refetch on app foreground/focus instead of interval polling.

## Architecture patterns

### Layered module structure

Each domain module follows a consistent layered pattern:

```
<module>.routes.ts       -> Express Router, mounts controller methods
<module>.controller.ts   -> HTTP layer: req/res handling, input validation
<module>.service.ts      -> Module orchestration layer
<module>.entity.ts       -> Drizzle pgTable schema
dto/                     -> Zod schemas for request/response types
repositories/            -> Direct DB access via Drizzle
services/                -> Business logic (often read/write split)
helpers/                 -> Pure utility functions
types/                   -> TypeScript type definitions
constants/               -> Magic values, defaults, enums
```

### Key conventions

- **Static classes**: Controllers, services, and repositories use `static` methods (no instantiation)
- **Composed services**: Top-level `*Service.ts` composes focused sub-services (e.g., `FilmsService` -> cache/detail/archive services)
- **Read/write separation**: Services often split into `*-read.service.ts` and `*-write.service.ts`
- **Find-or-create on writes only**: TMDB data is cached on demand by write paths (`findOrCreate`); GET handlers use `findForRead`, which returns an unsaved row for uncached titles instead of inserting one
- **Zod validation + normalization**: DTO/query schemas validate and normalize request input (defaulting/clamping in DTO layer)
- **Async handler wrapper**: All route handlers wrapped with `asyncHandler()` for error propagation
- **Viewer-aware responses**: Optional `resolveViewerUserIdFromHeaders` for personalizing public responses
- **In-memory caching**: TMDB client uses Map-based caches with TTL and in-flight request deduplication via the shared `createCachedTmdbFetcher` helper (`infrastructure/tmdb/tmdb-cache.helper.ts`) — wrap any new per-id TMDB read with it rather than writing a bespoke cache
- **Factory pattern**: `createApp()` for testable server creation
- **FK order in schema**: `entities.ts` exports in dependency order to satisfy FK references
- **Architecture guardrails**: `lint:arch` blocks cross-layer imports (controller->repository, dto->service/repository, etc.); the 380-line file cap is enforced by ESLint (`pnpm --filter @interis/api lint`)

## Testing

```bash
pnpm --filter @interis/api test
```

Tests use `bun:test`. Integration suites (`tests/integration/<module>/`) spin up a real Express server on a random port against the local Postgres in `DIRECT_DATABASE_URL`; `tests/contract/` and `tests/unit/` cover response shapes and pure logic. CI (`.github/workflows/test-suite.yml`) runs typecheck, lint, `lint:arch`, migrations, then the integration, contract and unit suites.

Tests create randomized users/titles/content without truncating existing data,
so they do not wipe seeded dev data. They must target a local Postgres, never
Neon. After a destructive `test:db:reset`, rerun migrations and
`db:seed:local`.

## Notes

- Film and TV data is fetched from TMDB on demand and cached locally.
- Auth supports two transports over one session core: web httpOnly access + refresh cookies (`requireAuth` transparently rotates an expired access token; frontend requests use `credentials: include`), and native Bearer tokens (`/api/auth/token/sign-up/email`, `/sign-in/email`, `/refresh`, `/sign-out`; send `Authorization: Bearer <accessToken>`; refresh explicitly against `/api/auth/token/refresh`).
- Ratings are on a 10-"rocket" scale: 0.5–10 in half steps.
- Public endpoints are intentionally rate-limited to protect backend resources.
- Username policy enforces 3-20 chars, lowercase alphanumeric + underscore, with a reserved list.
- Supported themes: rose-pine, null-log, nitrate, this-is-cinema, red-room (secret).
