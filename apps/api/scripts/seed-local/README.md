# Local seed suite

Fills the local Docker Postgres with realistic demo accounts, catalog titles,
logs, reviews, lists, follows, posts, notifications and activity-feed rows.

Run it from the repo root after the local database is up:

```bash
pnpm db:seed:local
# or: pnpm --filter @interis/api db:seed:local

# inside the running API container:
docker compose exec api bun run scripts/seed-local.ts
```

It needs `DIRECT_DATABASE_URL` (or `DATABASE_URL`) pointing at the local
Postgres from `docker-compose.yml`. The script fails closed on `*.neon.tech` and
any non-local host, so it cannot touch production. It is safe to rerun: its
deterministic seed accounts and any accounts under `@seed.interis.local` are
deleted (cascading their content and sessions) before the dataset is recreated,
while non-seed accounts and cached titles outside the synthetic catalog range
are left alone. Editing a seed account's email still resets it on rerun.

## Seeded accounts

All seed accounts use the password `interis-demo`. Onboarding is already
completed, and every account has the recovery question **"What was your first
pet's name?"** with the answer `interis`, so signing in goes straight to the app
and the recovery flow can be tested locally too.

| Username | Email | Role |
| --- | --- | --- |
| `demo` | `demo@seed.interis.local` | Main showcase profile with the fullest feed |
| `elif` | `elif@seed.interis.local` | Drama/romance fan, owns a shared list with `demo` as collaborator |
| `mert` | `mert@seed.interis.local` | Crime/classic film fan |
| `zeynep` | `zeynep@seed.interis.local` | Animation/family fan |
| `can` | `can@seed.interis.local` | Sci-fi/horror fan, season and episode reviews |
| `selin` | `selin@seed.interis.local` | Slow-cinema fan, secret theme unlocked |
| `siteadmin` | `admin@seed.interis.local` | Admin account |

The seeded catalog uses synthetic TMDB ids (`88000001`–`88000020` for films,
`89000001`–`89000008` for series), so it never collides with real TMDB cache
rows and works with the placeholder TMDB token in Docker. Nine seeded titles
have deterministic Turkish title/overview/tagline overlays (`media_translation`);
`perfect-days` and `severance` deliberately have none so the English fallback
notice can be exercised locally. Translation fixtures are replaced on every
rerun, keeping the seed idempotent.

## Module layout

`scripts/seed-local.ts` wires the CLI entrypoint to the DB connection;
`scripts/seed-local/database-url.ts` owns env validation and the local/Neon
host guard. Everything else lives in `scripts/seed-local/`:

| File | Responsibility |
| --- | --- |
| `database-url.ts` | Validates `DIRECT_DATABASE_URL`/`DATABASE_URL`, rejects Neon/non-local hosts, normalizes IPv6 loopback |
| `run.ts` | Orchestrates the steps and returns the summary printed by the entrypoint |
| `context.ts` | Seed context (db, now, catalog, users, refs), deterministic ids, timestamps, activity/notification helpers |
| `types.ts` | Shared types (`SeedContext`, `SeedReviewRef`, catalog types, …) |
| `catalog-films-data.ts`, `catalog-series-data.ts`, `catalog-genres.ts` | Static film/series definitions and genre helper |
| `catalog.ts` | Upserts catalog definitions into `movie` / `tv_series` |
| `translation-data.ts`, `translations.ts` | Deterministic Turkish overlays for seeded titles, replacing only the synthetic catalog rows on rerun |
| `accounts-data.ts` | Account profiles, top picks, themes and watch goals |
| `users.ts` | Deletes prior seed accounts, creates users/profiles/credentials/security answers/top picks/goals |
| `film-content-demo.ts`, `film-content-data.ts` | Curated film logs, attached/standalone reviews and watchlists per account |
| `films.ts` | Writes film logs, tags, reviews, interactions and activities |
| `series-content-data.ts`, `series-tracks-data.ts` | Series logs/reviews and watching/paused/watchlisted tracks with progress |
| `series-rows.ts` | Builds season/episode interaction rows and level activities |
| `series-reviews.ts` | Writes season/episode reviews and their activities |
| `series-logs.ts` | Writes series logs, standalone reviews and completed-series rows |
| `series.ts` | Writes series tracks and orchestrates the series steps |
| `lists-content-data.ts` | Curated ranked/unranked, public/private and collaborative lists |
| `lists.ts` | Writes lists, entries, likes, collaborators and list notifications |
| `social-content-data.ts`, `social.ts` | Follow graph, posts/comments/likes, review engagement and activity likes |
| `media-metadata.ts` | Shared activity metadata shapes for films, series and reviews |

## Using the seeded data

Sign in through the web app at `http://localhost:5173` or the token endpoints
used by native clients:

```bash
curl -s http://localhost:5000/api/auth/token/sign-in/email \
  -H 'content-type: application/json' \
  -d '{"email":"demo@seed.interis.local","password":"interis-demo"}'
```

The seeded accounts are meant for manual testing and demos:

- `demo` is the main showcase profile with the fullest feed, diary, reviews,
  lists, goals and notifications.
- `siteadmin` (`admin@seed.interis.local`) has admin access for the admin
  console.
- Other accounts have distinct taste so follow suggestions, social feeds,
  review likes/comments and shared lists have realistic overlap.
- You can edit seeded accounts in the UI. Rerun the seed command at any time to
  restore the baseline; it resets the deterministic seed accounts (even after
  an email edit) and deletes any other account under `@seed.interis.local`. Any
  account you registered with another email is preserved.

### Seed data and the test suite

The API tests write randomized fixture users, titles and content to the local
Postgres configured by `DIRECT_DATABASE_URL`; they never truncate the database,
so normal test runs leave your seeded dev data intact. `test:db:reset`
truncates every table (and refuses a database not named like a test DB unless
`TEST_DB_ALLOW_RESET=1`); after resetting, rerun:

```bash
pnpm --filter @interis/api db:migrate:local
pnpm db:seed:local
```

The seed script talks directly to Postgres and inserts rows using the Drizzle
schema, so after a schema change run `drizzle-kit generate` +
`db:migrate:local` first, then rerun the seed. Update the matching builder when
a new table or required column should be populated. Re-running the seed
upserts the synthetic catalog and rebuilds seed-account rows; deterministic ids
keep review/list/profile URLs stable across reruns.

## Adding fixtures

- Extend catalog titles in `catalog-*-data.ts`; keep new TMDB ids in the
  synthetic ranges and add a matching key to the key union.
- Add account content in the `*-content-data.ts` files (or split another user
  into its own file when a data file approaches the repo's 380-line lint cap).
- IDs come from `stableUuid("...")`, so links stay stable across reruns.
  Relative dates use `atDaysAgo(now, days)` so the seed always looks recent.
- Activity metadata must match the shapes in `activity-recorder.service.ts`;
  use `filmSubjectMetadata`, `seriesSubjectMetadata` and
  `reviewCreatedMetadata` from `media-metadata.ts` rather than hand-writing it.
- To add a new seed step: create its data/builder module under
  `scripts/seed-local/`, call it from `run.ts` after its dependencies, and log
  it in the summary if it adds something useful to report. Keep files under
  the 380-line lint cap by splitting data from writers.
