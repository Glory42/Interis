# Frontend (Web app)

React + Vite frontend for Interis.

## What this app includes

- Guest landing, home feed, diary, and profile experiences
- Films archive and film detail pages
- TV archive, series detail, and per-season pages
- Director and actor pages, ⌘K search, lists, and review detail pages
- Auth flows (sign in, join, recover, recovery question) with session cookies
- Settings pages (profile, preferences, account & security, favorites, genres, blocked, data, delete account)
- Admin console and developer page
- Feature-driven UI architecture with TanStack Router + Query

## Stack

| Layer | Tech |
| --- | --- |
| Framework | React 19 |
| Build | Vite 7 |
| Routing | TanStack Router (file-based) |
| Data | TanStack React Query |
| Styling | Tailwind CSS 4 |
| UI | shadcn-style primitives (Radix Slot, CVA) |
| Icons | Lucide |
| Validation | Zod |
| Auth | In-house JWT access + refresh cookies, sent by `apiRequest` |

## Getting started

The web app needs the API (port `5000`) and local Postgres/demo data to be
useful. From the repo root:

```bash
pnpm install
docker compose up -d postgres db-proxy
cp apps/api/.env.example apps/api/.env   # set JWT_ACCESS_SECRET; any non-empty TMDB token works with seeds
cp apps/web/.env.example apps/web/.env   # local proxy defaults already work
pnpm --filter @interis/api db:migrate:local
pnpm db:seed:local
pnpm dev                                 # or: pnpm --filter @interis/web dev
```

With the API and database running in Docker (`docker compose up`), seed once
with `docker compose exec api bun run scripts/seed-local.ts` and run
`pnpm --filter @interis/web dev`.

By default Vite runs on `http://localhost:5173` and proxies `/api` to the
backend. Use pnpm for workspace commands/dependencies; never run
`bun install`/`bunx`.

### Demo data for local UI work

Sign in with `demo@seed.interis.local` / `interis-demo` to see a populated home
feed, profiles, diary, reviews, mixed film+series lists, series progress and
notifications. All seeded accounts use the same password and recovery answer
`interis`; `siteadmin` (`admin@seed.interis.local`) has admin access. The seed
is safe to rerun and never touches Neon — see
[`../api/scripts/seed-local/README.md`](../api/scripts/seed-local/README.md)
for accounts and fixtures, and [`../../CONTRIBUTING.md`](../../CONTRIBUTING.md)
for the full development guide.

## Environment variables

Copy `apps/web/.env.example` to `apps/web/.env`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_PROXY_TARGET` | dev only | Vite proxy target for `/api` (usually `http://localhost:5000`) |
| `VITE_API_BASE_URL` | production usually | Absolute API base URL. Leave it **empty** in local dev (the example file is already empty) so `/api` requests go through the Vite proxy; set an absolute URL for production builds. |

## Scripts

Run from the repo root via `pnpm --filter @interis/web <script>` (or `cd apps/web && pnpm run <script>`):

```bash
pnpm --filter @interis/web dev              # start Vite dev server
pnpm --filter @interis/web routes:generate  # regenerate TanStack Router tree
pnpm --filter @interis/web typecheck        # route generation + TypeScript build check
pnpm --filter @interis/web lint             # ESLint
pnpm --filter @interis/web build            # production build
pnpm --filter @interis/web preview          # preview production build
pnpm --filter @interis/web test             # Vitest (run)
pnpm --filter @interis/web test:watch       # Vitest watch mode
pnpm --filter @interis/web test:coverage    # Vitest with coverage
```

## Testing

- Test runner: Vitest (`jsdom`, via `tests/support/environments/jsdom-native-fetch.ts`)
- UI testing: React Testing Library
- Network mocking: MSW (`tests/support/msw/*`)
- Shared setup: `tests/support/setup.ts`

Run tests:

```bash
pnpm --filter @interis/web test
```

## Route map

| Route | Description |
| --- | --- |
| `/` | Home feed (signed in) or guest landing |
| `/movies` | Films archive |
| `/movies/:tmdbId` | Film detail |
| `/serials` | TV archive |
| `/serials/:tmdbId` | Series detail |
| `/serials/:tmdbId/season/:seasonNumber` | Season page (phones) |
| `/director/:slug` | Director page |
| `/actor/:slug` | Actor page |
| `/reviews/:username/:reviewId` | Review detail |
| `/profile/:username/*` | Profile tabs (overview, diary, reviews, liked, watching, watchlist, stats, lists) |
| `/settings/*` | Profile, preferences, auth, favorites, genres, blocked, data, delete-account |
| `/login`, `/register`, `/forgot-password` | Auth |
| `/setup-security-question` | Recovery question setup |
| `/developer` | Public API terms and widget snippets |
| `/admin/*` | Admin console (overview, reports, users, content, audit, cache) |

## Project structure

```text
apps/web/
├── components.json
├── vite.config.ts
├── vitest.config.ts
├── tests/                     # Vitest + RTL + MSW suites and helpers
└── src/
    ├── main.tsx                  # app bootstrap, router + query providers
    ├── routeTree.gen.ts          # generated TanStack Router tree
    ├── routes/                   # file-based route definitions
    ├── features/                 # domain features (api + hooks + components)
    ├── locales/                  # en/tr i18n catalogues split by domain
    ├── components/               # shared ui/, layout/ and film/ (slate, poster card, rockets) components
    ├── lib/
    │   ├── api-client.ts         # fetch wrapper + API error handling
    │   ├── query-client.ts       # TanStack Query client setup
    │   ├── router/               # auth guards, param parsers, safe redirects
    │   └── utils.ts              # shared utilities (cn)
    └── types/
        └── api.ts                # Zod schemas + inferred TS types for API contracts
```

## Feature organization

Each feature in `src/features/` follows a consistent structure:

```
feature/
├── api.ts           # Feature API (requests + Zod schemas)
├── api/             # Larger features only (films, tv): requests/schemas/mappers/types behind the api.ts barrel
├── hooks/           # React Query hooks + query key factories
├── components/      # Feature-specific UI components
├── pages/           # Page-level components (when needed)
└── types.ts         # Local type definitions (when needed)
```

| Feature | Purpose |
| --- | --- |
| `admin/` | Admin console (overview, reports, users, content, audit log, cache) |
| `auth/` | Authentication, sign-in/join/recover forms, useAuth hook |
| `data-transfer/` | Export and import of your data |
| `developer/` | Developer page for the public API |
| `diary/` | Log and review dialog, diary entry CRUD |
| `feed/` | Home feed (grouped day cards, Now showing / Your week rail, composer) |
| `films/` | Films archive and detail, FilmCard |
| `interactions/` | Like/watchlist/rating interactions |
| `landing/` | Guest landing page |
| `lists/` | User-curated lists |
| `locale/` | Locale runtime, i18n provider and locale preference control (en/tr) |
| `media/` | Shared film/TV archive + detail UI (`MediaArchivePage`, `MediaActionsSidebar`, `MediaDetailsMainSection`, ...) |
| `moderation/` | Block and mute |
| `notifications/` | Notifications bell |
| `people/` | Director/actor pages |
| `posts/` | Short posts |
| `preferences/` | Shared theme/language preference pickers for the profile menu and guest popover |
| `profile/` | User profiles with tabs |
| `reports/` | Reporting content |
| `reviews/` | Review display and detail |
| `search/` | ⌘K search and recent searches |
| `settings/` | Settings pages |
| `social/` | Follow graph |
| `theme/` | Theme system (rose-pine, null-log, nitrate, this-is-cinema, red-room secret) |
| `tv/` | TV archive, series detail, seasons and episodes |
| `uploads/` | Avatar uploads |
| `viewer-status/` | Batched watched/liked/rating marks for poster cards |

## Data flow conventions

- **API functions** are exposed from `src/features/*/api.ts` (implemented in `api/requests.ts` for films and tv) with Zod-validated schemas.
- **Wire contracts** live in `@interis/contracts` (`packages/contracts/src/`) and are the single source of truth for app-facing request/response shapes shared by API, web and future mobile. Update the contract schema, API contract tests, and run `pnpm contracts:sync` whenever a wire shape changes.
- **Shared pure logic** belongs in `@interis/core` when it is platform-neutral and has or will have a second consumer; don't fork domain rules between API and web.
- **Shared web code** used by more than one feature belongs in `src/components/` (UI) or `src/lib/` (pure helpers), not nested under another feature's folder.
- **Data fetching hooks** live under feature hooks (`src/features/*/hooks/*`) using TanStack Query.
- **Query key factories** are exported as `*Keys` objects (e.g., `filmKeys`, `seriesKeys`, `authKeys`, `feedKeys`) for consistent cache key management.
- **Requests include cookies** (`credentials: include`) for authenticated endpoints.
- **Smart retry**: Queries do NOT retry on 400, 401, 403, 404, 408, 422; other errors retry once. Mutations never retry.
- **Freshness**: queries stay fresh for 2 minutes and don't refetch on window focus or reconnect; there is no polling.
- **Architecture linting**: ESLint caps files at 330 lines and stops `api.ts`/`api/` modules importing routes, components or pages.

## Routing patterns

- **Auth guards**: `beforeLoad` hooks with `requireAuthenticatedUser` / `requireGuestUser` / `requireAdminUser`.
- **Param validation**: `beforeLoad` validates route params (positive int, slug format) with redirects on failure.
- **Data prefetching**: `loader` functions use `queryClient.prefetchQuery` for route-driven data loading.
- **Route error boundaries**: Major routes define `errorComponent` boundaries for resilient failures.
- **Route matching for active state**: Active tab/nav state derives from route matching APIs, not pathname string parsing.
- **Safe redirects**: `getSafeRedirectPath()` prevents open redirect attacks.

## Notes

- In local dev, keep `VITE_API_BASE_URL` empty so `/api` calls go through the Vite proxy.
- If routes change, run `pnpm --filter @interis/web routes:generate` (also included in build/typecheck scripts).
- Run `pnpm --filter @interis/web typecheck`, `lint`, `lint:types`, `test` and `build` before opening a PR touching web code; `pnpm audit:repo` and `pnpm contracts:check` cover repo-wide and contract drift checks.
- Supported themes: rose-pine, null-log, nitrate, this-is-cinema, red-room (secret) (see `ADDING-THEMES.md` at the repo root). Theme-switch signatures live in `src/theme-transitions.css` keyed by the target theme; language switches use a short app-shell fade. Both respect `prefers-reduced-motion`.
