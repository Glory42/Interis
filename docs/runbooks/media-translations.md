# Runbook: Media translation overlay backfill

Last reviewed: 2026-12-25
Owner: Backend
Related docs/ADRs: [`apps/api/README.md`](../../apps/api/README.md), [`docs/legal/compliance-register.md`](../legal/compliance-register.md), issue #311 under epic #305

## When to use this

After deploying the translation overlay layer (`media_translation`), or when
`GET /api/admin/cache` shows cached titles with low Turkish overlay coverage.
Cached titles pick up translations on their next write path and during
`refresh-oldest`; this procedure backfills the rest without writing on GET.

## Prerequisites

- Local: `DIRECT_DATABASE_URL` points at local Postgres (`docker compose up
  postgres`), migrations are applied, and `TMDB_ACCESS_TOKEN` is set in the API
  environment (a real token is required for backfill fetches).
- Production: an authenticated admin session/cookie for `/api/admin/*`. Never
  point the local script at Neon or any non-local host; it fails closed.
- No admin password is required for the translation backfill endpoint.

## Steps

Local (direct database, local-only guard):

```bash
pnpm --filter @interis/api db:migrate:local
pnpm db:backfill:translations
```

Production (admin endpoint, one bounded batch per call):

1. Check coverage with `GET /api/admin/cache` (`translations.movies` /
   `translations.serials` `{ translated, total }`).
2. Call `POST /api/admin/cache/backfill-translations` as an admin with
   `{"kind":"movie","limit":25}`, then repeat as needed; do the same with
   `"kind":"serial"`. `limit` is optional and capped at 25; the response
   returns `{ refreshed, remaining, titles }`.
3. Titles that have no Turkish translation on TMDB remain in `remaining` and
   serve English with the fallback notice; refreshing them again just rotates
   them behind older rows.

## Verification

- Each response reports `refreshed` and `remaining`; audit log
  (`GET /api/admin/audit`) records one `cache.backfill_translations` entry per
  call with target type `movie` or `serial`.
- `GET /api/admin/cache` coverage counts increase for translated titles.
- Local script logs refreshed/overlay counts and exits cleanly.

## Rollback / recovery

Overlays are derived catalog metadata, not user data. Re-run the endpoint or
delete affected `media_translation` rows; no personal data is involved. If a
run fails partway, repeat it — writes are idempotent composite-key upserts.

## Post-incident / follow-up

Translation changes are catalog-only; no legal inventory update is needed
unless a new processor, locale, or user field is added.
