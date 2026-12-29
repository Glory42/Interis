---
title: API Overview
description: Public API scope, endpoint behavior, and implementation-backed notes.
---

## Scope

Interis currently exposes a **public read-only API** mounted at:

```txt
/api/public
```

All routes are `GET` and use `:username` path params.

## Implemented endpoints

| Path | Default `limit` | Max `limit` | Notes |
| --- | ---: | ---: | --- |
| `/api/public/:username/profile` | - | - | Profile summary + stats |
| `/api/public/:username/top4` | - | - | Top picks by category |
| `/api/public/:username/recent` | 10 | 20 | Activity feed (compact) |
| `/api/public/:username/activity` | 30 | 100 | Activity feed (expanded) |
| `/api/public/:username/reviews` | 50 | 200 | Movie + TV reviews |
| `/api/public/:username/lists` | 50 | 200 | Public lists only |
| `/api/public/:username/likes` | 50 | 200 | Liked movie + TV media |
| `/api/public/:username/watchlist` | 50 | 200 | Watchlisted movie + TV media |
| `/api/public/:username/diary` | 50 | 200 | Movie + TV diary entries; also `offset` (max 5000) |
| `/api/public/:username/movies/watched` | 50 | 200 | Watched movies (movie-only) |
| `/api/public/:username/serials/:tmdbId` | - | - | Serial progress + stats |
| `/api/public/:username/serials/currently-watching` | 10 | 30 | In-progress serials, most recent first |
| `/api/public/:username/serials/watched` | 50 | 200 | Fully watched serials (series-only) |

All endpoints also accept the optional `locale` query parameter; see [Localization](#localization).

## Response conventions

- **HTTP 200** for successful reads.
- Errors use `{ "error": { "message": string, "code": string } }`.
- **HTTP 400** (`BAD_REQUEST`) when `/serials/:tmdbId` gets a non-numeric `tmdbId`.
- **HTTP 404** (`NOT_FOUND`, `"User not found"`) when username is missing.
- **HTTP 429** when a rate limit is exceeded.
- **HTTP 500** (`INTERNAL_SERVER_ERROR`) for unhandled errors.
- `Cache-Control: public, max-age=300, stale-while-revalidate=600` is set on successful public responses (`max-age=60` on `User not found`).


## Localization

Every public endpoint accepts an optional `locale` query parameter:

- `locale=en` (default, also used for missing, unsupported or malformed values) returns English media text, matching the existing response plus additive `translationFallback: false` flags.
- `locale=tr` returns Turkish TMDB-sourced media metadata where a real translation exists, and falls back to English with `translationFallback: true` when it is missing.
- Localized fields are media metadata only (for example media `title` and season/episode names). User-authored content — reviews, posts, list titles/notes, diary notes, bios, usernames — is never translated.
- `Accept-Language` headers are ignored; only the whitelisted `locale` query value (mapped server-side to TMDB language tags) is used.
- Public `Cache-Control` and `Vary` headers are unchanged. The server response cache keys by the full request URL (`req.originalUrl`), so `en` and `tr` responses are cached separately and never mixed.
- Public GET handlers only read translation overlays; they never write translation rows.

### Link previews, share cards and push copy

- `/api/public/meta/*` and `/api/public/og/*.jpg` accept the same optional `?locale=tr` opt-in; missing, `en`, unsupported or malformed values keep the existing English copy and URLs byte-for-byte.
- `/api/public/og/recap-story/:username/:year.jpg` also accepts an optional `?theme=` selecting the card palette: `wrap` (persona-coloured, the default when omitted) or a supported site theme id (`rose-pine`, `null-log`, `nitrate`, `this-is-cinema`, `red-room`). Unknown values fall back to the Wrap palette; each theme is cached separately. The in-app picker only lists `red-room` once it is unlocked.
- Turkish link-preview metadata localizes the generated copy and media titles where a Turkish overlay exists, and its generated card `image` URL carries `locale=tr` (alongside any content `v=` version). Turkish share cards render localized text and Intl-formatted numbers/ratings.
- Public caches and the server card cache key on the full URL/locale, so English and Turkish metadata/cards are cached separately and never mixed. `Accept-Language` remains ignored; user-authored content is never translated.
- Browser push payloads use each recipient's stored `profile.locale` (`en` or `tr`, English fallback) for notification and moderation copy while keeping the same deep-link URLs and payload privacy.

## Rate limiting

Public routes use a dedicated per-IP limiter:

| Limiter | Window | Max | Key |
| --- | --- | --- | --- |
| Per-IP | 1 min | 60 requests | `IP` |

See [Rate Limits](/reference/rate-limits/) for full details.

The broader `/api` limiter is configured to skip `/public/*`, so public traffic is governed by the dedicated limiter above.

## Data visibility notes

- Lists endpoint returns only rows where `isPublic = true`.
- Likes/watchlist include both movie and TV rows.
- Diary includes both movie and TV entries merged and sorted by watched date. It is the only endpoint with `offset` paging.
- Activity/recent return the same feed item shape, but with different default/max limits.
- Currently-watching lists series with the "watching" status; completed, paused, and dropped series are excluded.
- Ratings are on a 0.5–10 scale in 0.5 steps (`null` when unrated).
- Movies watched / serials watched are each movie-only or series-only (unlike likes/watchlist, which mix both media types).

## Endpoint docs

Use the detailed pages for params, field notes, and examples:

- [Profile](/api/endpoints/profile/)
- [Top 4](/api/endpoints/top4/)
- [Recent](/api/endpoints/recent/)
- [Reviews](/api/endpoints/reviews/)
- [Lists](/api/endpoints/lists/)
- [Likes](/api/endpoints/likes/)
- [Watchlist](/api/endpoints/watchlist/)
- [Diary](/api/endpoints/diary/)
- [Activity](/api/endpoints/activity/)
- [Movies Watched](/api/endpoints/movies-watched/)
- [Serials Progress](/api/endpoints/serials-progress/)
- [Serials Currently Watching](/api/endpoints/serials-currently-watching/)
- [Serials Watched](/api/endpoints/serials-watched/)
