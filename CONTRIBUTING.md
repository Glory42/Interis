# Contributing to Interis

Thank you for your interest in contributing to Interis. This document covers the project architecture, development workflow, coding conventions, and guidelines for submitting changes.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Found a security issue? Report it privately — see [SECURITY.md](SECURITY.md).

## Table of contents

- [Project overview](#project-overview)
- [Architecture](#architecture)
- [Development setup](#development-setup)
- [Local development workflow](#local-development-workflow)
- [Database workflow](#database-workflow)
- [Coding conventions](#coding-conventions)
- [Backend conventions](#backend-conventions)
- [Frontend conventions](#frontend-conventions)
- [Performance conventions](#performance-conventions)
- [Adding a new feature](#adding-a-new-feature)
- [Testing](#testing)
- [Quality checks](#quality-checks)
- [AI agent guidance](#ai-agent-guidance)
- [Adding a custom theme](#adding-a-custom-theme)
- [Submitting changes](#submitting-changes)

## Project overview

Interis is a social film and TV diary. It is a pnpm workspace monorepo with four apps (and reserved `packages/*` for shared workspace code):

| Package | Purpose |
| --- | --- |
| `apps/api/` | Express 5 API running on Bun, with Drizzle ORM, in-house JWT auth, TMDB integration |
| `apps/web/` | React 19 SPA with TanStack Router + Query, Tailwind CSS v4 |
| `apps/docs/` | Astro (Starlight) documentation site |
| `apps/e2e/` | Playwright end-to-end tests |

pnpm manages dependencies and workspaces with a single root `pnpm-lock.yaml`; Bun remains the runtime for the API and Bun scripts/tools. Never run `bun install`, `bun add`, or `bunx` — use `pnpm install`, `pnpm add --filter <package>`, and `pnpm exec <tool>`.

The frontend proxies `/api` requests to the backend during development.

### Key capabilities

- Log film and TV watches with dates, 0.5–10 rocket ratings in half steps, rewatches, and reviews
- Follow users, browse a personalized activity feed, write short posts, comment and like
- Browse film and TV archives with genre/language/period/sort filters
- TV tracking down to seasons and episodes
- Director and actor pages
- Public profile pages with stats, diary, reviews, lists, likes, and watchlists
- Lists, notifications, blocking/muting, content reports, and an admin panel
- CSV data export/import
- Public API endpoints (`/api/public/*`) for external widgets
- Avatar uploads via Cloudflare R2
- Theme system (rose-pine, null-log, nitrate, this-is-cinema, red-room secret)

## Architecture

### High-level data flow

```
Browser -> Vite dev server (proxy /api) -> Express 5 backend (on Bun)
                                           |
                                    In-house auth (JWT access + rotating refresh cookies)
                                           |
                                    Domain modules (controller -> service -> repository)
                                           |
                                    Drizzle ORM -> PostgreSQL (Neon in prod, local Postgres in dev/tests)
                                           |
                                    TMDB API (on-demand cache)
```

### Backend layers

```
src/
├── index.ts              # createApp() factory, middleware, global error handler, startServer()
├── types/express.d.ts    # req.user / req.session typing
├── commons/              # Shared cross-cutting concerns
│   ├── auth/             # Session resolution from request headers, suspension check
│   ├── constants/        # Shared activity/archive constants
│   ├── errors/           # AppError and typed subclasses
│   ├── helpers/          # Pagination, param parsing, text helpers
│   ├── http/             # Validation/error response helpers, crawler detection
│   ├── middlewares/      # requireAuth, requireAdmin, blockCrawlers, rate limiters, helmet, trusted-origin check
│   ├── utils/            # asyncHandler, Pino logger
│   └── validation/       # Shared Zod schemas (tmdbId, isoDate, pagination)
├── infrastructure/       # External system integrations
│   ├── cache/            # Generic TTL cache
│   ├── config/           # Zod-validated env, trusted origins
│   ├── database/         # Drizzle client, auth entities, entity barrel, local Neon proxy
│   ├── r2/               # Cloudflare R2 presigned upload URLs
│   ├── routing/          # register-routes.ts (mounts every module router)
│   └── tmdb/             # TMDB API client with caching + DTOs
└── modules/              # Domain modules (22, incl. auth and the shared media/media-interactions code)
```

### Frontend layers

```
src/
├── main.tsx              # Router + QueryClient bootstrap
├── routes/               # TanStack Router file-based routes
├── features/             # Domain features (25 features; Films/TV shared code in `media`)
│   └── <feature>/
│       ├── api.ts        # API calls with Zod validation
│       ├── hooks/        # React Query hooks + query key factories
│       ├── components/   # Feature-specific UI components
│       └── pages/        # Page-level components
├── components/           # Shared UI (`ui/`), layout and film/rating components
├── lib/                  # Core utilities
│   ├── api-client.ts     # Generic fetch wrapper with timeout + error handling
│   ├── query-client.ts   # QueryClient configuration
│   ├── router/           # Auth guards, param parsers, safe redirects, RouteErrorBoundary
│   └── utils.ts          # cn() utility (clsx + tailwind-merge)
└── types/                # Shared TypeScript types + Zod schemas
```

### Module pattern (backend)

Every domain module follows the same layered structure:

```
<module>.routes.ts       # express.Router(), each handler wrapped in asyncHandler()
<module>.controller.ts   # Static class: HTTP req/res, input validation, calls service
<module>.service.ts      # Static facade: delegates to specialized sub-services
<module>.entity.ts       # Drizzle pgTable schema definition
dto/                     # Zod schemas for request/response validation
repositories/            # Direct DB access via Drizzle (static methods)
services/                # Business logic sub-services (read/write split)
helpers/                 # Pure utility functions (formatting, normalization)
types/                   # TypeScript type definitions
constants/               # Magic values, defaults, enums
policies/                # Business rules (e.g., username/password policy)
```

Not every module has every folder. Films and TV live in `modules/films` and `modules/tv`; code both use goes in `modules/media` (see [ADR 0003](docs/adr/0003-films-and-tv-as-code-naming-wire-names-unchanged.md)). URLs, API paths, tables and JSON keep `movies`/`serials`/`movie`/`tv`.

### Feature pattern (frontend)

Every feature follows a consistent structure:

```
feature/
├── api.ts           # API functions returning typed promises, Zod-validated
├── hooks/           # Custom React Query hooks (useQuery, useMutation, useInfiniteQuery)
│   └── use<Feature>.ts
├── components/      # Reusable UI components for this feature
├── pages/           # Page-level components composed for routes
└── types.ts         # Local type definitions (if not in api.ts)
```

Folders are added as needed; larger features (`films`, `tv`, `profile`) split `api.ts` into an `api/` directory behind it.

### Design principles

- **Feature-first backend**: each domain owns its controller/service/repository/dto/helpers/types. See [apps/api/README.md](apps/api/README.md).
- **TMDB on demand**: film and TV data is fetched from TMDB when first needed and cached locally; there is no bulk mirror or import.
- **Separate models**: diary entries (watch logs) and reviews are modeled separately by design.
- **Read-optimized profiles**: public profile routes are tuned for read-heavy traffic and widget integration.
- **Route-driven frontend**: the frontend is route-driven and feature-oriented, with route-level error boundaries for major layouts.
- **API decomposition**: film/TV frontend APIs are split into `api/{schemas,types,mappers,requests}` submodules behind stable `api.ts` barrels.
- **DTO normalization**: backend query parsing is schema-first with explicit default/clamp normalization.
- **Architecture enforcement**: ESLint `max-lines` rules (330 lines per frontend file, 380 per backend file) and backend `pnpm lint:arch` prevent oversized files, cross-layer imports, and reintroduction of removed transitional wrappers.
- **Performance-first**: scoped cache invalidation, paginated list endpoints, batched queries (no N+1) and cached external API reads are enforced conventions — see [Performance conventions](#performance-conventions) and the `/performance-check` skill.

## Development setup

### Prerequisites

- Node 26 and pnpm 12 (pinned by `.nvmrc` and the root `packageManager`)
- Bun 1.3+ when running the API, tests or scripts directly on the host
- Docker for the local PostgreSQL + local Neon HTTP proxy (`docker compose up -d postgres db-proxy`)
- A raw TMDB API read access token (the client adds the `Bearer ` prefix) for real search/trending/uncached titles; the local seed catalog works with the placeholder token
- Local dev, tests and seeds must **never** run against Neon — Neon is
  production-only and local traffic drains the Free plan's monthly
  network-transfer quota. With `NODE_ENV=test`, `db.ts` throws if
  `DIRECT_DATABASE_URL` is unset or points at a `*.neon.tech` host, and the
  seed script refuses Neon/non-local hosts.

### Option A — Docker Compose (full stack, zero host setup)

```bash
docker compose up
# in another terminal, once the API container is running:
docker compose exec api bun run scripts/seed-local.ts
```

Spins up a local Postgres database, applies migrations automatically, and
starts both the API and frontend with hot reload (bind-mounted source) —
`docker compose up` alone is enough for a clean clone to run without any
manual `.env` setup. Copy [`.env.example`](.env.example) to a root `.env` only
if you want real TMDB data (`TMDB_ACCESS_TOKEN`) or a non-default
`JWT_ACCESS_SECRET`. The seeded catalog works with Compose's placeholder TMDB
token. After seeding, sign in at `http://localhost:5173` as
`demo@seed.interis.local` / `interis-demo`.

`apps/api`'s database client (`@neondatabase/serverless`) only speaks Neon's
HTTP protocol, so `docker-compose.yml` fronts the local Postgres container
with `ghcr.io/timowilhelm/local-neon-http-proxy` — see
`apps/api/src/infrastructure/database/local-proxy.ts` for how the app
switches to it (`USE_LOCAL_DB_PROXY=true`, set by Docker Compose and the
`apps/api/.env.example` defaults). Migrations run through a separate
direct-`pg` path (`apps/api/scripts/docker-migrate.ts`) since migrations need
multi-statement execution, which Neon's HTTP driver can't do; with
`NODE_ENV=test` the app also talks to Postgres directly over
`DIRECT_DATABASE_URL`.

### Option B — Host development (recommended while coding)

1. Clone the repository, enter the project directory, and install all workspace dependencies once from the repo root:

```bash
pnpm install
```

This also installs the Husky hooks via the root `prepare` script. `pnpm` and the Node version in `.nvmrc` are pinned at the repo root; the API runtime still uses Bun.

2. Set up the backend environment:

```bash
cd apps/api
cp .env.example .env
```

Fill in `apps/api/.env` (see [`apps/api/.env.example`](apps/api/.env.example) for the optional R2 and integration keys):

```env
DATABASE_URL=postgres://interis:interis@localhost:5432/interis
DIRECT_DATABASE_URL=postgres://interis:interis@localhost:5432/interis
USE_LOCAL_DB_PROXY=true
JWT_ACCESS_SECRET=<generate-a-random-string, 32+ chars>
TMDB_ACCESS_TOKEN=<your-tmdb-read-access-token-or-local-dev-placeholder>
CORS_ORIGIN=http://localhost:5173
PORT=5000
```

`TMDB_ACCESS_TOKEN` is the raw TMDB API read access token (the client adds the
`Bearer ` prefix) and must be non-empty for env validation; if you don't have a
real token yet, put any placeholder (for example
`TMDB_ACCESS_TOKEN=local-dev-placeholder`) — seeded catalog titles will work,
while search/trending/archive/uncached titles will fail TMDB calls.

3. Set up the frontend environment:

```bash
cd ../web
```

Create `apps/web/.env`:

```env
VITE_API_PROXY_TARGET=http://localhost:5000
VITE_API_BASE_URL=
```

4. Start the local database, run migrations and fill the database with demo
   data (return to the repo root first):

```bash
cd ../..
docker compose up -d postgres db-proxy
pnpm --filter @interis/api db:migrate:local   # applies to local Postgres via DIRECT_DATABASE_URL
pnpm db:seed:local                            # safe to rerun; seeds catalog + demo accounts/content
```

Keep the database and proxy running. `db:migrate:local` is the local migration
path; `pnpm --filter @interis/api exec drizzle-kit migrate` targets Neon and is
for the Render pre-deploy step only. `db:seed:local` refuses Neon/non-local
hosts, resets deterministic seed accounts and any `@seed.interis.local`
accounts, and preserves other local accounts — see
[Local development workflow](#local-development-workflow).

5. Start both services:

```bash
# from the repo root (runs API + web with concurrently)
pnpm dev

# or separately
pnpm --filter @interis/api dev
pnpm --filter @interis/web dev
```

6. Open `http://localhost:5173` in your browser and sign in with a seeded
   account, e.g. `demo@seed.interis.local` / `interis-demo`.

## Local development workflow

### Everyday loop

```bash
docker compose up -d postgres db-proxy   # local Postgres :5432 + Neon HTTP proxy :4444
pnpm dev                                  # API :5000 + web :5173 (Vite proxies /api)
```

- API-only: `pnpm --filter @interis/api dev`; web-only:
  `pnpm --filter @interis/web dev`; API+web: `pnpm dev`.
- The Vite dev server proxies `/api` to `VITE_API_PROXY_TARGET`
  (`http://localhost:5000`); keep `VITE_API_BASE_URL` empty in local dev.
- Real TMDB search/trending/archive/new-title flows need a real
  `TMDB_ACCESS_TOKEN`; seeded titles, logs, reviews, lists, feed, profiles and
  media detail pages for seeded titles work with the placeholder token in
  `apps/api/.env.example`.
- Optional integrations (R2 avatar uploads, Web Push/VAPID) are off when their
  env keys are unset; local development and seeds do not need them.

### Local seed data

`apps/api/scripts/seed-local.ts` (orchestrating the modules in
`apps/api/scripts/seed-local/`) fills the local Docker Postgres with a complete
demo dataset:

```bash
pnpm db:seed:local                         # root alias
pnpm --filter @interis/api db:seed:local   # same command
docker compose exec api bun run scripts/seed-local.ts  # inside running API container
```

All seeded accounts use password `interis-demo` and recovery question
**"What was your first pet's name?"** with answer `interis`. Onboarding is
already complete and a security question is already set, so sign-in goes
straight to the app.

| Username | Email | Use for |
| --- | --- | --- |
| `demo` | `demo@seed.interis.local` | Main showcase profile (fullest feed, diary, reviews, lists, goals, notifications) |
| `elif` | `elif@seed.interis.local` | Drama/romance fan; owns a shared list with `demo` as collaborator |
| `mert` | `mert@seed.interis.local` | Crime/classic film fan |
| `zeynep` | `zeynep@seed.interis.local` | Animation/family fan |
| `can` | `can@seed.interis.local` | Sci-fi/horror fan; season and episode reviews/progress |
| `selin` | `selin@seed.interis.local` | Slow-cinema fan; secret theme unlocked |
| `siteadmin` | `admin@seed.interis.local` | Admin account (`/admin/*`) |

What gets seeded: 20 films + 8 series cached with synthetic TMDB ids
(`88000001+` / `89000001+`, safe from real TMDB collisions), profiles, socials,
themes, favorite genres, top picks, watch goals, film/series logs, tags/notes,
attached and standalone reviews, season/episode progress and reviews, likes,
watchlists, ranked/unranked public/private/mixed lists, collaborators, follows,
posts, comments, notifications and activity-feed rows.

How it stays safe and rerunnable:

- **Local guard:** requires `DIRECT_DATABASE_URL` (or `DATABASE_URL`) and refuses
  `*.neon.tech` and non-local hosts. It never touches production.
- **Idempotent:** each run deletes its deterministic seed accounts and any users
  whose email ends with `@seed.interis.local` (cascading their content/sessions),
  upserts the synthetic catalog, and recreates seed rows with deterministic ids
  so links stay stable. Non-seed accounts and non-seed cached titles are
  preserved.
- **Restores baseline:** edit seeded accounts in the UI freely; rerun
  `pnpm db:seed:local` to reset them. Register a different email if you want a
  manual test account to survive reruns.
- **Tests:** API integration tests add randomized users/titles/content to the
  local `DIRECT_DATABASE_URL` DB without truncating it, so normal test runs
  leave seeded data intact. `test:db:reset` truncates every table and refuses a
  DB not named like a test database unless `TEST_DB_ALLOW_RESET=1`; after using
  it, rerun `pnpm --filter @interis/api db:migrate:local` and
  `pnpm db:seed:local`.
- **Schema changes:** run `drizzle-kit generate` +
  `db:migrate:local` first; if the schema adds tables/columns the seed should
  cover, update the matching seed module and rerun `pnpm db:seed:local`.
- **Extending the seed:** see
  [`apps/api/scripts/seed-local/README.md`](apps/api/scripts/seed-local/README.md)
  for the module map (`run.ts`, catalog, accounts, films, series, lists,
  social, context/types) and how to add fixtures. Keep seed files under the
  380-line lint cap by splitting data from writers, use `stableUuid(...)` for
  IDs, and mirror `activity-recorder.service.ts` metadata shapes via
  `media-metadata.ts`.

### Typical change checklist

- **Schema:** edit entity → export from `src/infrastructure/database/entities.ts`
  in FK order → `pnpm --filter @interis/api exec drizzle-kit generate` →
  `pnpm --filter @interis/api db:migrate:local` → update seed fixtures if
  needed → `pnpm db:seed:local` → add migration/integration tests.
- **API route/module:** add module files → mount router in
  `register-routes.ts` → `pnpm --filter @interis/api lint:arch` →
  `pnpm audit:routes` (every `*.routes.ts` must be mounted).
- **Wire shape:** update zod schemas in `packages/contracts/src/` + contract
  tests (`apps/api/tests/contract/`) → `pnpm contracts:sync` →
  `pnpm contracts:check`.
- **Web route:** add file under `apps/web/src/routes/` →
  `pnpm --filter @interis/web routes:generate`.
- **Theme:** edit `@interis/theme` (`packages/theme/src/`) →
  `pnpm themes:sync` → `pnpm audit:themes` (see `ADDING-THEMES.md`).
- **Docs site/LLM files:** edit `apps/docs/src/content/docs` or
  `apps/docs/public/llms.txt` → `pnpm --filter @interis/docs build`
  (`llms-full.txt` regenerates during build; `pnpm --filter @interis/docs llms:check`
  verifies it).

## Database workflow

Interis uses Drizzle ORM with PostgreSQL. The schema is defined across entity files in each module and re-exported centrally from `src/infrastructure/database/entities.ts` in FK-dependency order.

### Entity definition order

Entities are exported in dependency order to satisfy foreign key references:

1. Auth tables from `infrastructure/database/auth.entity.ts` (`user`, `authSessions`, `securityAnswers`, `credentials`)
2. Media tables (`films` → `movie`, `tvSeries` → `tv_series` plus the series diary/interaction tables, `people`)
3. User tables (`profiles`, `profileTopPicks`)
4. Activity tables (`diaryEntries`, `reviews` + comments/likes, `filmInteractions` → `movie_interaction`, `posts`, social `follows`/`activities`)
5. Curation tables (`lists`, `listEntries`, `listLikes`)
6. Safety and admin tables (`userBlocks`/`userMutes`, `notifications`, `reports`, `adminAuditLog`)

### Adding a new table

1. Create `<module>.entity.ts` in the appropriate module directory.
2. Define the table using `pgTable` from Drizzle.
3. Declare FKs with `.references(() => other.id, { onDelete: ... })`. Module queries use explicit joins, so Drizzle `relations()` are optional (only the auth entities declare them).
4. Add an explicit `index()` for every column that will be filtered or joined on (FK columns like `userId`/`movieId`, anything used in a `WHERE`/`JOIN` elsewhere) — the primary key alone won't cover those lookups. See `diary.entity.ts` or `social.entity.ts` for the pattern.
5. Export the entity file from `src/infrastructure/database/entities.ts` in FK order.
6. Generate and apply the migration:

```bash
pnpm --filter @interis/api exec drizzle-kit generate   # writes the SQL to drizzle/
pnpm --filter @interis/api db:migrate:local            # applies it to your local Postgres
```

7. If the table should be populated for local demos, add fixtures/builders in
   `apps/api/scripts/seed-local/` (wired from `run.ts`) and rerun
   `pnpm db:seed:local`. Existing local tables/rows not created by the seed are
   unaffected.

### Drizzle configuration

```typescript
// drizzle.config.ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/infrastructure/database/entities.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
```

## Coding conventions

### General

- Use TypeScript everywhere. No JavaScript files.
- Use ES modules (`import`/`export`), not CommonJS.
- Use pnpm for dependency/workspace management (`pnpm install`, `pnpm add --filter <package>`, `pnpm exec`); never run `bun install`/`bun add`/`bunx`. Bun is the runtime/test runner for the API and Bun scripts/tools (`bun test`, package scripts that invoke `bun`).
- Workspace code lives in `apps/*` and shared platform-neutral packages in `packages/*`; apps may depend on packages, never on other apps. Use `workspace:*` for internal dependencies.
- Keep files focused. One responsibility per file.
- Prefer explicit types over `any`. Let inference work where it is clear.
- Use `async`/`await`, not `.then()` chains.

### Naming

- Backend: `kebab-case` files with a layer suffix (`films-cache.service.ts`, `diary.dto.ts`; middlewares and `asyncHandler.ts` are named after their export), `PascalCase` for classes, `camelCase` for functions/variables.
- Frontend: `PascalCase` files for React components (shadcn-style primitives in `components/ui/` stay lowercase), `use<Thing>.ts` for hooks, `kebab-case` for other modules, `camelCase` for functions/variables.
- API routes: `kebab-case` (e.g., `/api/viewer-status`).
- Database tables: `camelCase` for Drizzle table exports (`diaryEntries`), singular `snake_case` for actual table names (`diary_entry`).
- Code says Film/Series/Tv; wire names (URLs, API paths, tables, JSON) keep `movies`/`serials`/`movie`/`tv`.

### Imports

- Group imports: standard library, third-party, internal.
- Use `@/` path alias in frontend imports.
- The backend has no path alias; use relative imports.

## Backend conventions

### Controllers

- Static classes with methods that map to route handlers.
- Extract and validate input from `req.params`, `req.query`, `req.body`.
- Call service methods and send responses.
- Never contain business logic.

```typescript
export class ExampleController {
  static async getAll(req: Request, res: Response): Promise<void> {
    const parsed = ExampleQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      sendValidationError(res, parsed.error);
      return;
    }

    const result = await ExampleService.findAll(parsed.data);
    res.status(200).json(result);
  }
}
```

### Services

- Static facades that delegate to specialized sub-services.
- Contain business logic, orchestration, and data transformation.
- Never touch `req` or `res` directly.

```typescript
export class ExampleService {
  static async findAll(params: QueryParams) {
    return ExampleReadService.findAll(params);
  }
}
```

### Repositories

- Static classes with direct Drizzle database operations.
- One method per query pattern.
- Return typed results, never raw SQL.

```typescript
export class ExampleRepository {
  static async findAll(page: number, limit: number) {
    return db.select().from(examples).limit(limit).offset((page - 1) * limit);
  }
}
```

### DTOs

- Zod schemas that define request/response shapes.
- Use `.safeParse()` in controllers for validation.
- On failure, respond with `sendValidationError(res, parsed.error)` (400 with error details).

```typescript
import { z } from 'zod';

export const CreateExampleSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});
```

### Error handling

- Wrap all route handlers with `asyncHandler()` (`commons/utils/asyncHandler.ts`), which forwards rejected promises to the global error handler.
- Throw `AppError` subclasses (`NotFoundError`, `ConflictError`, … from `commons/errors/app-error.ts`) in services; the global error handler at the end of `src/index.ts` turns them into `{ error: { message, code, details } }` responses.
- Use `sendBadRequest()`, `sendValidationError()` and friends from `commons/http/validation-response.helper.ts` for validation failures.

### Auth

Auth is in-house (`modules/auth`): a short-lived JWT access token (15 min by default, signed with `JWT_ACCESS_SECRET` via `jose`) and an opaque refresh token that rotates on every use, both in HTTP-only cookies. Passwords are hashed with argon2id via `Bun.password`.

- Use `requireAuth` middleware for protected routes. It sets `req.user`/`req.session` and transparently refreshes an expired access token.
- Use `requireAdmin` (after `requireAuth`) for admin-only routes.
- For optional auth, use `resolveViewerUserIdFromHeaders()` from `commons/auth/session-resolver.helper.ts`.

### TMDB integration

- Always use the TMDB client from `infrastructure/tmdb`.
- Film and TV data is cached in the DB on demand, not bulk imported.
- Read paths must not write cache rows: use `FilmsCacheService.findForRead` / `TvCacheService.findForRead` in GET handlers (uncached titles come back unsaved with `id = UNSAVED_MEDIA_ID`), and keep `findOrCreate` for write paths (log, review, list, interaction).
- Wrap any new per-id TMDB read (detail, credits, similar/recommendations, etc.) with `createCachedTmdbFetcher` from `infrastructure/tmdb/tmdb-cache.helper.ts` — it gives you TTL caching and in-flight request de-duplication for free. Don't write a bespoke `Map`-based cache per endpoint.

## Frontend conventions

### Components

- Functional components with TypeScript.
- Use `cn()` from `@/lib/utils` for conditional class names.
- Use theme role tokens (`--fg`, `--muted-foreground`, `--line`, `--film`, `--series`, …), `shell-*`/`surface` classes and `text-muted-foreground`/`border-border/*` utilities instead of hardcoded colours.
- Modals use the project's own `ModalShell` (`@/components/ui/ModalShell`) with a controlled `isOpen` and a `theme-modal-panel` content element, not Radix Dialog — see `ReviewEditDialog.tsx`.
- Keep components small and focused.
- Extract reusable UI to `src/components/ui/` and cross-feature components to
  `src/components/`; cross-feature pure helpers belong in `src/lib/`. Keep
  feature-specific components in `src/features/<feature>/components/`.
- Shared wire shapes live in `@interis/contracts` and platform-neutral pure
  domain rules in `@interis/core` — don't re-declare contract shapes or fork
  shared rules inside a feature.

```tsx
import { cn } from '@/lib/utils';

interface ExampleCardProps {
  title: string;
  className?: string;
}

export function ExampleCard({ title, className }: ExampleCardProps) {
  return (
    <div className={cn('rounded-lg border p-4', className)}>
      <h3>{title}</h3>
    </div>
  );
}
```

### API functions

- Live in `src/features/<feature>/api.ts`.
- Use the `apiRequest<TResponse, TBody>(path, options)` helper from `@/lib/api-client`, not raw `fetch`.
- Validate responses with Zod schemas.
- Include cookies via `credentials: 'include'` (handled by `apiRequest`).

```typescript
import { z } from 'zod';
import { apiRequest, type QueryRequestOptions } from '@/lib/api-client';

const ExampleSchema = z.object({ id: z.number(), name: z.string() });

export async function fetchExamples({ signal }: QueryRequestOptions = {}) {
  const response = await apiRequest<unknown>('/api/examples', { signal });
  return ExampleSchema.array().parse(response);
}
```

### React Query hooks

- Live in `src/features/<feature>/hooks/`.
- Export query key factories as `<feature>Keys`.
- Use `useQuery` for reads, `useMutation` for writes.
- Invalidate only the specific query key(s) that actually changed after a mutation — never invalidate a whole top-level key (`queryKey: feedKeys.all` / `["movies"]`) unless every query in that namespace genuinely needs to refetch. TanStack Query matches by prefix, so a broad invalidation silently refetches every unrelated cached query in that namespace.
- Any list tied to user-generated content (feed, likes, watchlist, reviews) should use `useInfiniteQuery` with a bounded page size, not a plain `useQuery` that fetches the whole collection.

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchExamples, createExample } from '../api';

export const exampleKeys = {
  all: ['examples'] as const,
  lists: () => [...exampleKeys.all, 'list'] as const,
  detail: (id: number) => [...exampleKeys.all, 'detail', id] as const,
};

export function useExamples() {
  return useQuery({ queryKey: exampleKeys.lists(), queryFn: fetchExamples });
}

export function useCreateExample() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExample,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exampleKeys.lists() });
    },
  });
}
```

### Routing

- Routes are defined in `src/routes/` using TanStack Router file-based routing.
- Use `beforeLoad` for auth guards and param validation.
- Use `loader` for data prefetching.
- Use `validateSearch` for query parameter validation.

```typescript
import { createFileRoute } from '@tanstack/react-router';
import { requireAuthenticatedUser } from '@/lib/router/auth-guards';

export const Route = createFileRoute('/settings')({
  beforeLoad: async ({ context, location }) => {
    await requireAuthenticatedUser({
      queryClient: context.queryClient,
      redirectPath: location.pathname,
    });
  },
  component: SettingsLayoutRoute,
});
```

### Auth guards

Use the provided guards from `@/lib/router/auth-guards`:

- `requireAuthenticatedUser({ queryClient, redirectPath })` - redirects to `/login` if not authenticated, and to `/setup-security-question` if the user has no security question yet.
- `requireGuestUser(queryClient)` - redirects to `/movies` if already authenticated.
- `requireAdminUser({ queryClient, redirectPath })` - redirects to `/` if not an admin.

### Error handling

- Use `ApiError` from `@/lib/api-client` for API errors.
- Use `isApiError()` type guard for conditional handling.
- Display user-friendly error messages in the UI.

## Performance conventions

Apply these to every new feature, not just when something is already slow:

- **Query invalidation**: invalidate only the specific keys a mutation actually changes — never a bare top-level key (see [React Query hooks](#react-query-hooks) above).
- **No background polling**: never add `refetchInterval` (or any timer) that hits a DB-backed endpoint — it keeps Neon compute awake. Refetch on focus, mount or mutation instead.
- **No DB writes from read paths**: GET handlers use `findForRead`, never `findOrCreate` (see [TMDB integration](#tmdb-integration)).
- **Crawlers stay off the API**: `blockCrawlers` refuses crawler requests before any DB work; only `/api/users/:username/**` is crawlable. Widen `CRAWLABLE_PATH_PATTERN` only deliberately.
- **External API calls**: cache per-id reads from TMDB (or any third-party API) with `createCachedTmdbFetcher` (see [TMDB integration](#tmdb-integration) above) instead of hitting the network on every request.
- **Independent async work**: run independent `await`s via `Promise.all`, not sequentially.
- **N+1 queries**: never loop over rows firing one query per row. Batch-fetch with `inArray(...)`, build a `Map` for lookup, then assemble results in a synchronous pass.
- **Pagination**: any list endpoint tied to user-generated content (feed, likes, watchlist, reviews, lists) must be bounded and paginated from day one, with a default limit applied server-side even when the client omits one.
- **Indexes**: see [Adding a new table](#adding-a-new-table) above — every FK/filter column needs an explicit `index()`.
- **Frontend state sync**: don't use `useEffect` + `setState` to copy a prop or query result into local state. Either derive the value during render or force a remount with `key={id}`.
- **List rendering**: wrap repeated grid/list item components in `React.memo` when they render inside a page that also holds unrelated local state (menus, filters, tabs).

Run the `/performance-check` skill (`.claude/skills/performance-check/`, mirrored in `.agents/skills/performance-check/` for Codex) against your diff before opening a PR — it audits for all of the above.

## Adding a new feature

### Backend

1. Create a directory under `src/modules/<feature>/`.
2. Define the entity in `<feature>.entity.ts`.
3. Export the entity file from `src/infrastructure/database/entities.ts` in FK order.
4. Generate and apply the migration (`pnpm --filter @interis/api exec drizzle-kit generate && pnpm --filter @interis/api db:migrate:local`).
5. Create the repository, service, controller, and routes files.
6. Mount the router in `src/infrastructure/routing/register-routes.ts`.
7. Add DTOs, helpers, types, and constants as needed.
8. Run `pnpm lint:arch` to check layer boundaries.
9. If the feature is demo-visible, add local seed fixtures under
   `apps/api/scripts/seed-local/` and rerun `pnpm db:seed:local`.

### Frontend

1. Create a directory under `src/features/<feature>/`.
2. Define API functions in `api.ts` with Zod validation.
3. Create React Query hooks in `hooks/`.
4. Build UI components in `components/`.
5. Create the route file in `src/routes/`.
6. Run `pnpm --filter @interis/web routes:generate` to update the route tree.
7. If the feature changes the API wire shape, update `@interis/contracts` and run
   `pnpm contracts:sync` (see [Typical change checklist](#typical-change-checklist)).

## Testing

### Backend

Tests use `bun:test`. Integration suites run against a real server instance (`createApp()` listening on a random port) and a real local Postgres.

Core directories:

- `apps/api/tests/integration/<module>/*` - route + auth + DB integration suites
- `apps/api/tests/contract/*` - error/response-shape contract tests
- `apps/api/tests/unit/<module>/*` - pure helper/service unit tests
- `apps/api/tests/support/app/*` - test server, HTTP client, cookie jar, auth-flow helpers
- `apps/api/tests/support/db/*` - test database helpers
- `apps/api/tests/support/factories/*` - deterministic test data builders

Minimal pattern (`tests/integration/<module>/example.test.ts`):

```typescript
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { apiRequest } from "../../support/app/http-client";
import { startTestServer } from "../../support/app/test-server";

describe("health", () => {
  let server: Awaited<ReturnType<typeof startTestServer>> | null = null;

  beforeAll(async () => {
    server = await startTestServer();
  });

  afterAll(async () => {
    await server?.close();
  });

  it("returns 200", async () => {
    const response = await apiRequest(server!.baseUrl, "/api/health");
    expect(response.status).toBe(200);
  });
});
```

Run tests (needs a local Postgres up — `docker compose up postgres db-proxy` —
with `DIRECT_DATABASE_URL` pointing at it; the suite throws rather than fall
back to Neon):

```bash
pnpm --filter @interis/api test                # everything
pnpm --filter @interis/api test:integration
pnpm --filter @interis/api test:contract
pnpm --filter @interis/api test:unit
pnpm --filter @interis/api test:coverage       # includes src coverage floor
pnpm --filter @interis/api test:db:reset       # reset the test DB (TEST_DB_ALLOW_RESET=1 for a DB not named "test")
```

Integration tests create randomized users/titles/content in the local
`DIRECT_DATABASE_URL` database without truncating the DB, so seeded local data
survives normal test runs. `test:db:reset` is destructive (refuses a DB not
named like a test database unless `TEST_DB_ALLOW_RESET=1`) — if you run it
against your dev DB, rerun `db:migrate:local` and `pnpm db:seed:local`
afterwards. Never run tests against Neon.

### Frontend

Frontend tests use Vitest + React Testing Library + MSW.

Core directories:

- `apps/web/tests/unit/*` - `lib` helpers, shared components and per-feature tests
- `apps/web/tests/integration/*` - feature/API integration tests
- `apps/web/tests/support/msw/*` - API handlers and server setup
- `apps/web/tests/support/render/*` - render helpers

Run tests:

```bash
pnpm --filter @interis/web test
```

### E2E

Playwright suites live in `apps/e2e/tests/` (`smoke/`, `journeys/`). Playwright starts the API entrypoint and builds/serves the web app through `vite preview` (mode `preview`) itself, so it needs the backend env (local Postgres, `JWT_ACCESS_SECRET`, a real `TMDB_ACCESS_TOKEN`). The `chromium` project runs the desktop suite; `mobile-chromium` runs the smoke suite and `*.mobile.spec.ts` journeys at a 390px viewport. Smoke also includes axe accessibility checks on the public pages.

```bash
pnpm --filter @interis/e2e typecheck      # tsc --noEmit
pnpm --filter @interis/e2e lint           # fast ESLint pass (incl. anti-slop rules)
pnpm --filter @interis/e2e lint:types     # type-aware anti-slop pass
pnpm --filter @interis/e2e test:smoke     # or test:journeys, or test for everything
```

## Quality checks

Run these before submitting a PR (or from the repo root: `pnpm typecheck && pnpm lint && pnpm lint:types && pnpm lint:arch && pnpm test && pnpm build`):

```bash
# Backend (needs local Postgres up; never Neon)
pnpm --filter @interis/api typecheck
pnpm --filter @interis/api lint
pnpm --filter @interis/api lint:types
pnpm --filter @interis/api lint:arch
pnpm --filter @interis/api test
pnpm --filter @interis/api test:coverage

# Frontend
pnpm --filter @interis/web test
pnpm --filter @interis/web typecheck
pnpm --filter @interis/web lint
pnpm --filter @interis/web lint:types
pnpm --filter @interis/web build

# Shared packages / docs / generated artifacts / repo audits
pnpm --filter @interis/core typecheck
pnpm --filter @interis/core lint
pnpm --filter @interis/core lint:types
pnpm --filter @interis/docs llms:check
pnpm --filter @interis/docs build
pnpm contracts:check        # wire changes: run pnpm contracts:sync first
pnpm audit:repo             # skills, agents, themes, queries, routes, env, legal, llms
```

Run the scoped commands for what you changed, and run `pnpm audit:repo` before
opening a PR (CI's Repo Tooling job enforces it). If you changed API wire
shapes, update `packages/contracts/src/` and contract tests, run
`pnpm contracts:sync`, and verify `pnpm contracts:check`. If you changed the
docs site or LLM docs, run `pnpm --filter @interis/docs llms:check` and
`pnpm --filter @interis/docs build`.
Local seed data is for manual verification and demos, not a CI requirement; run
`pnpm db:seed:local` when you need a clean populated environment.

`lint` is the fast syntax pass, including the repo-local anti-slop rules in
`tools/eslint-plugin-interis` (chained type assertions, `as any`,
conditional empty-object spreads, `refetchInterval`, focused/skipped tests,
new module mocks outside the allowlist, raw `fetch()` outside the api client's
allowlist, and unwrapped route handlers), plus `no-non-null-assertion` in
`src`. `lint:types` is the
slower type-aware pass (floating/misused promises, unnecessary assertions); it
runs in CI rather than the pre-commit hook because it builds the TypeScript
program.

A Husky pre-commit hook runs ESLint (`--fix`) on staged `apps/web`/`apps/api`
files automatically — it installs itself the first time you run `pnpm install`
at the repo root (`prepare` script), so no separate setup step is needed.

### CI

GitHub Actions ([`.github/workflows/test-suite.yml`](.github/workflows/test-suite.yml))
is path-aware on PRs:

- **Classify Changes** runs on every PR/push and classifies changed files via `tools/ci-changes.ts` (also checked by `bun test tools`). Outputs: `api`, `web`, `e2e`, `docs`, `tooling`, `mobile`.
  - `apps/api/**`, `packages/contracts/**`/`packages/core/**` (and root/lockfile/config/workflow changes) → backend + e2e (+ tooling for code changes).
  - `apps/web/**` → frontend + e2e (+ tooling); `apps/e2e/**` → e2e (+ tooling).
  - `packages/theme/**` → backend + frontend + e2e + mobile (+ tooling); `packages/contracts/**`/`packages/core/**` → api + web + e2e + mobile + tooling.
  - `apps/docs/**`, `docs/**`, root/other `*.md` → docs build job only (link-check runs separately); `docs/legal/**` and `docs/runbooks/**` also trigger Repo Tooling.
  - `apps/mobile/**` → mobile (+ tooling) when a mobile job exists.
  - `tools/eslint-plugin-interis/**` → backend + frontend + e2e (+ tooling, since all three apps load it); other `tools/**`, `.claude/**`, `.agents/**`, `docs/agents/**` → Repo Tooling.
  - Root config/lockfile/workflow, unknown root files, empty changed-file lists, or git-diff failure → **all scopes** (fail-safe).
  - Pushes to `master` always run the full suite.
- **Gated jobs** use job-level `if` (skipped jobs report as skipped/success, not pending): Frontend Tests (tests/typecheck/lint/type-aware lint/build), Docs Build (`llms:check` + `astro check` + build), Backend Static Checks (typecheck/lint/type-aware lint/arch/migration drift/contracts OpenAPI drift), Backend Tests (Postgres container + migrations + coverage), E2E Tests (`a` environment + real TMDB secret + Chromium; runs the built preview web app), Repo Tooling (`bun test tools` + `pnpm audit:repo`). The `bun.lock` guard lives in Classify Changes so it runs even on docs-only PRs.
- **CI Required** is an always-running aggregator (`needs` all jobs) that fails only on failure/cancelled and passes when inapplicable jobs are skipped; branch protection can require this single check (existing per-job checks also remain green/skipped). Do not switch the workflow to workflow-level `paths-ignore`, which leaves required checks pending; CodeQL stays always-on for the same reason.
- Backend tests run against a throwaway `postgres:16-alpine` service container (`DIRECT_DATABASE_URL` points at it) — no Neon database is involved. The e2e job needs the `a`
[environment](https://docs.github.com/en/actions/deployment/targeting-different-environments/using-environments-for-deployment)
for the real `TMDB_ACCESS_TOKEN` secret. Repo Tooling's `pnpm audit:repo` verifies skills sync and agent docs/lessons, `@interis/theme` data + generated CSS/registry parity, narrow query invalidation, mounted routes, env docs, legal docs/register/inventories, and LLM docs freshness (`llms:check`); `pnpm contracts:check` verifies the generated OpenAPI artifact in the Backend Static Checks job.

Two more workflows run alongside it: [`.github/workflows/codeql.yml`](.github/workflows/codeql.yml)
scans JavaScript/TypeScript on PRs, `master` pushes and a weekly schedule (kept always-on as it is cheap and may be a required check), and
[`.github/workflows/link-check.yml`](.github/workflows/link-check.yml) runs
lychee over the Markdown docs when they change.

## AI agent guidance

The repo ships instructions for AI coding agents, checked in so every tool starts from the same context:

- [`AGENTS.md`](./AGENTS.md) — the shared project guide: commands, architecture, domain notes, layer rules and performance guidelines. Codex reads it directly.
- [`CLAUDE.md`](./CLAUDE.md) — imports `AGENTS.md` via `@AGENTS.md` and adds only Claude Code-specific notes.
- `.claude/skills/` and `.agents/skills/` — the same workflow skills, mirrored for Claude Code/OpenCode and Codex respectively:
  - **Delivery workflow:** `work-ticket` (issue → tests → implementation → verification → fresh-context `pre-pr-review` → PR evidence), `pre-pr-review` (fresh-context Standards + Spec review with head-bound PASS marker), `spec-to-tickets` (settled PRD → GitHub epic + child issues with binary acceptance criteria and blocking edges), `retro-lesson` (turn a repeated failure into a durable check/test in `docs/agents/lessons.json`).
  - **Specialists:** `add-theme`, `codebase-audit`, `codebase-cleanup`, `commit`, `performance-check`, `refactor-hunt`.
  - **Legal/privacy:** `legal-audit`, `legal-review`, `legal-draft` (see [`docs/legal/README.md`](docs/legal/README.md)).
- [`docs/agents/README.md`](docs/agents/README.md) — workflow overview, `docs/agents/templates/` (issue, epic/PRD, PR body, research brief), lessons registry, runbook index.

When a project convention changes, update `AGENTS.md` (and this file if the rule is contributor-facing). When you add or edit a skill, edit `.claude/skills/`, update the skill list in `AGENTS.md`/`CLAUDE.md` and run `pnpm skills:sync`; `pnpm skills:check` and `pnpm audit:agents` (also the Repo Tooling CI job via `pnpm audit:repo`) verify both trees and the agent docs/lessons stay in sync. Never paste `.env` values, tokens or real user PII into prompts, issues or PRs.

## Submitting changes

1. Create a branch from `master` with a descriptive name (e.g., `feat/movie-reviews`, `fix/diary-rating-display`).
2. Make your changes following the conventions above.
3. Run quality checks (type check, lint, tests, build, `pnpm audit:repo`).
4. Commit with a clear message describing what changed and why.
5. Open a pull request — the [PR template](.github/pull_request_template.md) prompts for:
   - A summary of the changes and the issue link (`Fixes #N` / `Refs #N`).
   - Evidence and the verification commands actually run (`pnpm audit:repo` included).
   - Any relevant screenshots or screen recordings for UI changes (390px and 1280px).
   - Notes on database migrations, risk, legal/privacy impact and runbook impact.
   - When an agent prepared the PR: a fresh-context `pre-pr-review` PASS section with a head-bound marker (`<!-- pre-pr-review: PASS sha=<head> -->`). Any new commit invalidates it.

### Commit message format

Use a simple prefix convention, optionally with a scope (`refactor(web):`, `fix(api):`):

- `feat:` - new feature
- `fix:` - bug fix
- `refactor:` - code restructuring without behavior change
- `docs:` - documentation changes
- `chore:` - tooling, config, or maintenance changes
- `test:` - test additions or modifications

Examples:

```
feat: add TV series archive page
fix: resolve duplicate auth cookie issue
refactor(api): split films service into read/write sub-services
docs: update backend README with module patterns
```

### Code review checklist

Before requesting review, verify:

- [ ] TypeScript compiles without errors
- [ ] Lint passes with no warnings
- [ ] Tests pass (backend and frontend)
- [ ] Build succeeds (frontend)
- [ ] Environment variable changes are documented
- [ ] Database migrations are included for schema changes
- [ ] API contracts are validated with Zod on both sides
- [ ] New routes have appropriate auth guards
- [ ] New list endpoints are paginated/bounded, and mutations invalidate only the specific queries that changed (see [Performance conventions](#performance-conventions))

## Adding a custom theme

Themes in Interis are a full-stack feature whose IDs, picker metadata and token values live in the platform-neutral `@interis/theme` package (`packages/theme/src/ids.ts`, `registry.ts`, `tokens.ts`); backend validation and web runtime consume it. `pnpm themes:sync` generates `apps/web/src/theme-tokens.css` and `apps/web/public/theme-registry.js` (never edit them by hand). Adding a theme means updating the package, regenerating the artifacts and updating the two web test `THEME_IDS` lists, with **no database migration** (the theme column is stored as `text`).

See [ADDING-THEMES.md](ADDING-THEMES.md) for the complete step-by-step guide, which covers:
- How the theme system architecture works
- All required CSS token categories
- Step-by-step instructions for adding a theme
- Theme-switch transition signatures and where they live (`src/theme-transitions.css`)
- How to retire a theme without breaking existing users
- File checklist for verification
