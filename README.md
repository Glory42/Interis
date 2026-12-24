<div align="center">

# Interis

**Every watch, remembered.**

A social diary for films and TV. Log what you watch, rate it from 0.5 to 10 rockets,
track shows one episode at a time, and see what the people you follow are watching.

[**Open Interis**](https://interis.gorkemkaryol.dev) ·
[Public API docs](https://docs.interis.gorkemkaryol.dev) ·
[Contributing](CONTRIBUTING.md) ·
[Report a bug](https://github.com/Glory42/Interis/issues/new/choose)

[![Test Suite](https://github.com/Glory42/Interis/actions/workflows/test-suite.yml/badge.svg)](https://github.com/Glory42/Interis/actions/workflows/test-suite.yml)
[![License: GPL v3](https://img.shields.io/badge/license-GPLv3-blue.svg)](LICENSE)

![Interis home page with an example diary and this week's trending films and TV](docs/screenshots/home.webp)

</div>

## Features

- **Diary** — log films and episodes with a date, a 0.5–10 rocket rating, rewatches, likes and an optional review
- **Films & TV** — browse trending titles and an archive filtered by genre, language and sort, with director and actor pages
- **TV tracking** — follow series season by season and episode by episode
- **Social feed** — follow people and get a timeline of their logs, reviews, lists and posts
- **Profiles** — public pages with favourites, diary, reviews, likes, watchlist, lists and stats
- **Themes** — five hand-made themes, including the hidden Red Room, from a pure-black terminal to a cream cinema lobby
- **Public API** — read-only endpoints for embedding your diary in your own site

## Screenshots

| Profile | Diary |
| --- | --- |
| ![A public profile with favourite films and series and recent activity](docs/screenshots/profile.webp) | ![A profile's diary, grouped by month with rocket ratings](docs/screenshots/diary.webp) |
| **Film page** | **TV page** |
| ![The film page for Third Star with ratings, synopsis and credits](docs/screenshots/film.webp) | ![The TV page for Re:ZERO with ratings, synopsis and credits](docs/screenshots/series.webp) |

![The films archive with a trending reel and genre, sort and language filters](docs/screenshots/archive.webp)

### Themes

Rose Pine, NULL://LOG, Nitrate, This Is Cinema and the secret Red Room — pick
one in settings, or [add your own](ADDING-THEMES.md).

![Theme examples from Interis](docs/screenshots/themes.webp)

## Public API

Anyone can read a user's public data, with no key, from
`https://api.interis.gorkemkaryol.dev/api/public/:username/*` — profile,
recent activity, diary, reviews, lists, likes, watchlist and top 4.

```bash
curl https://api.interis.gorkemkaryol.dev/api/public/glory42/top4
```

See the [API docs](https://docs.interis.gorkemkaryol.dev) for every endpoint,
response shapes and rate limits.

## Tech stack

| | |
| --- | --- |
| **Frontend** | React 19, Vite, TanStack Router + Query, Tailwind CSS v4, Radix/shadcn |
| **Backend** | Bun, Express 5, TypeScript, Zod, in-house JWT auth |
| **Data** | PostgreSQL (Neon) with Drizzle ORM; TMDB fetched on demand and cached |
| **Storage** | Cloudflare R2 for avatars |
| **Hosting** | Render (API), Cloudflare Pages (web + docs) |

## Running locally

### Host development (recommended while coding)

Node 26, pnpm 12, Bun 1.3+ and Docker are needed. Keep Postgres and the
local Neon HTTP proxy in Docker, run the apps on the host with hot reload:

```bash
git clone https://github.com/Glory42/Interis.git
cd Interis
pnpm install

cp apps/api/.env.example apps/api/.env   # set JWT_ACCESS_SECRET (32+ chars); TMDB token can be a placeholder
cp apps/web/.env.example apps/web/.env   # local proxy defaults already work

docker compose up -d postgres db-proxy
pnpm --filter @interis/api db:migrate:local
pnpm db:seed:local
pnpm dev
```

Open `http://localhost:5173` — the API runs on `http://localhost:5000` and the
web app proxies `/api` to it. `TMDB_ACCESS_TOKEN` is the raw TMDB API read
access token (the client adds the `Bearer ` prefix) and must be non-empty for
env validation; a placeholder such as `local-dev-placeholder` is enough for
the seeded catalog, while a real token is needed for search, trending and
uncached titles.

### Full Docker Compose stack

```bash
docker compose up
```

This starts Postgres, applies migrations automatically, and runs the API on
`http://localhost:5000` and the app on `http://localhost:5173`. Root
[`.env.example`](.env.example) is optional Compose overrides (for example a
real `TMDB_ACCESS_TOKEN`). In another terminal, fill the stack with demo data:

```bash
docker compose exec api bun run scripts/seed-local.ts
```

### Demo accounts

The seed suite is safe to rerun, refuses Neon/non-local databases, and resets
its deterministic seed accounts plus any accounts under `@seed.interis.local`
(other local accounts are kept).
Seed accounts have onboarding complete and a recovery question set. Sign in
with any of:

| Username | Email | Notes |
| --- | --- | --- |
| `demo` | `demo@seed.interis.local` | Main showcase profile |
| `elif` | `elif@seed.interis.local` | Owns a shared list with `demo` as collaborator |
| `mert` | `mert@seed.interis.local` | Crime/classic fan |
| `zeynep` | `zeynep@seed.interis.local` | Animation/family fan |
| `can` | `can@seed.interis.local` | Season/episode reviewer |
| `selin` | `selin@seed.interis.local` | Slow-cinema fan |
| `siteadmin` | `admin@seed.interis.local` | Admin account |

All use password `interis-demo` and recovery answer `interis`. The suite seeds
20 films, 8 series, logs, reviews, lists, follows, posts, notifications and
activity feed rows. See
[`apps/api/scripts/seed-local/README.md`](apps/api/scripts/seed-local/README.md)
for the module layout, how to extend fixtures and how seed data interacts with
tests and resets.

For env vars, testing, conventions and contributing, start with
[CONTRIBUTING.md](CONTRIBUTING.md#development-setup).

## Project layout

This is a pnpm workspace monorepo with one root `pnpm-lock.yaml`; Bun remains the API runtime and runs Bun-specific scripts/tests.

```text
apps/
├── api/    Express API — domain modules, Drizzle schema, migrations, local seed suite
├── web/    React app
├── docs/   Astro + Starlight site for the public API
└── e2e/    Playwright smoke and journey tests
packages/
├── contracts/  Zod wire contract + generated OpenAPI document
├── core/       Platform-neutral pure domain rules
└── theme/      Theme IDs, metadata and tokens (generated web CSS/registry)
```

## Documentation

| Read this | For |
| --- | --- |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Setup, architecture, conventions, testing, CI |
| [apps/api/README.md](apps/api/README.md) | Backend modules, env vars, API surface, local seed data |
| [apps/web/README.md](apps/web/README.md) | Frontend structure and local dev workflow |
| [apps/api/scripts/seed-local/README.md](apps/api/scripts/seed-local/README.md) | Local seed accounts, fixtures and module layout |
| [apps/docs/README.md](apps/docs/README.md) | Working on the API docs site |
| [ADDING-THEMES.md](ADDING-THEMES.md) | Adding a theme |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deploying to Render and Cloudflare Pages |
| [docs/adding-an-app.md](docs/adding-an-app.md) | Adding the future Expo/React Native app in this workspace |
| [CONTEXT.md](CONTEXT.md) and [docs/adr](docs/adr) | Domain language and architecture decisions |

## Contributing

Issues and pull requests are welcome — start with [CONTRIBUTING.md](CONTRIBUTING.md).
By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Please report
security issues privately as described in [SECURITY.md](SECURITY.md).

## License

[GPL-3.0](LICENSE). Film and TV data and images come from [TMDB](https://www.themoviedb.org/);
Interis uses the TMDB API but is not endorsed or certified by TMDB.
