---
title: Data Shapes
description: Shared response object notes used across Interis public endpoints.
---

This page summarizes common structures so endpoint pages can stay focused.

## Localized media text (`?locale=`)

Every public endpoint accepts an optional `locale` query parameter (`en` default, `tr` Turkish; see [API Overview](/api/overview/#localization)). Media-bearing objects include a `translationFallback` boolean:

- `false` when the displayed media text is the requested locale's real text (or English was requested).
- `true` when Turkish was requested but the title/season/episode text was missing and English was returned instead.

`translationFallback` is present on media items such as top 4 items, feed `movie` objects, review rows, interaction rows (`/likes`, `/watchlist`, `/movies/watched`), list entries, diary `media`, serial progress `series`/seasons, currently-watching rows (and their `currentEpisode`), and watched-series rows. User-authored text (reviews, notes, list titles, bios) is never translated.

## Profile object

Returned by `/profile`.

Key fields:

- `username`, `displayUsername`, `name`
- `avatarUrl`, `bio`, `location`
- `favoriteGenres[]`, `themeId`, `createdAt`
- `stats` with `movieEntryCount`, `serialEntryCount`, `reviewCount`, `movieCount`, `listCount` (public lists only), `followerCount`, `followingCount`

## Top 4 payload

Returned by `/top4`.

- `categories` array with category objects (`id`, `key`, `supported`, `items`)
- Category keys are currently `movie` and `serial` (at most 4 items each)
- Item `mediaType` is `"movie"` or `"tv"`
- Each item has `slot`, `mediaType`, `mediaSource`, `mediaSourceId`, `entityId`, `tmdbId`, `title`, `posterPath`, `releaseYear`, `translationFallback`

## Feed item (`recent`, `activity`)

Both endpoints return `FeedItem[]`.

```json
{
  "id": "activity-id",
  "type": "review",
  "kind": "review",
  "createdAt": "2026-01-10T12:00:00.000Z",
  "actor": {
    "id": "user-id",
    "username": "your_username",
    "displayUsername": null,
    "avatarUrl": null
  },
  "movie": null,
  "post": null,
  "review": null,
  "list": null,
  "metadata": {
    "action": null,
    "excerpt": null,
    "targetUsername": null,
    "rating": null,
    "rewatch": null,
    "hasReview": null,
    "mediaType": null,
    "containsSpoilers": null,
    "reviewId": null,
    "commentId": null,
    "movieId": null,
    "postId": null,
    "postMediaId": null,
    "postMediaType": null,
    "seasonNumber": null,
    "episodeNumber": null,
    "listId": null,
    "listTitle": null,
    "logId": null,
    "watchedDate": null
  },
  "engagement": {
    "likeCount": 0,
    "commentCount": 0,
    "viewerHasLiked": null
  }
}
```

### Feed item notes

- `movie` holds a film or a series; check `movie.mediaType` (`"movie"` or `"tv"`). Its `title` is localized for `?locale=` and its `translationFallback` flag reports missing translations.
- `metadata.movieId` is Interis' internal id, not a TMDB id. Use `movie.tmdbId` for TMDB lookups.
- `viewerHasLiked` is currently `null` in public feed responses (no viewer context is passed).
- Depending on activity type, `movie`, `post`, or `review` can be `null`.
- `kind` may be a derived value (for example `liked_comment`, `liked_post`, `commented_post`).
- `seasonNumber` and `episodeNumber` are populated for season/episode interactions (`liked_movie`, `review`). Both are `null` for movie/series-level activities.
- For `liked_movie` activities on seasons/episodes, `metadata.rating` will be non-null when the action was a rating (not a like); `metadata.rating` is `null` for pure like actions.
- `listId` and `listTitle` are populated for `created_list` activities; both are `null` for all other activity types. `listTitle` is the list's current title. A `created_list` activity for a private list is left out, and shows again if the list is made public.
- `list` is a list preview object on `created_list` items (`id`, `title`, `description`, `isRanked`, `isPublic`, `derivedType`, `itemCount`, `coverImages` as `{ itemType, posterPath }[]`); it is `null` on every other activity kind.
- Activities about a review, post, diary log or list that has since been deleted are left out. A `diary_entry` stays after its review is deleted, with `review: null` and `metadata.hasReview: false`.
- On `review`, `liked_review` and `diary_entry` items, `metadata.excerpt` is the start of the current review text, so it reflects edits.
- On `diary_entry` items, `metadata.rating` and `metadata.rewatch` are the log's current values, so they reflect edits. `metadata.logId` is the log's id and `metadata.watchedDate` (`YYYY-MM-DD`) the day it was watched, which can be earlier than `createdAt` (the day it was logged). Both are `null` on other items.
- On `commented` and `commented_post` items, `metadata.excerpt` is the start of the comment's current text, so it reflects edits.

## Review row (`/reviews`)

Key fields:

- `id`, `content`, `containsSpoilers`, `createdAt`, `updatedAt`
- media fields: `tmdbId`, `title`, `posterPath`, `releaseYear`, `mediaType`, `translationFallback`
- score field: `rating` (0.5–10 in 0.5 steps, taken from the linked diary log; `null` for reviews without a rated log)

## Interaction rows (`/likes`, `/watchlist`)

Key fields:

- `tmdbId`, `title`, `posterPath`, `releaseYear`, `translationFallback`
- `runtime` (episode runtime for TV), `genres` (`{ id, name }[]` or `null`), `mediaType` (`"movie"` or `"tv"`)
- `lastInteractionAt`

Note: `/likes` and `/watchlist` mix both `movie` and `tv` rows. `/movies/watched` uses this exact same row shape but is movie-only. `/serials/watched` has a different, series-specific shape — see the Watched Serials payload section below.

## List row (`/lists`)

Key fields:

- list fields: `id`, `title`, `description`, `isRanked`, `createdAt`, `updatedAt`, `itemCount`
- `items[]` entries: `position`, `note`, `itemType` (`"movie"` or `"serial"`), `tmdbId`, `title`, `posterPath`, `releaseYear` (`firstAirYear` for series), `translationFallback`

## Diary row (`/diary`)

Key fields:

- diary fields: `id`, `mediaType`, `watchedDate`, `rewatch`, `liked`, `createdAt`, `updatedAt`
- rating: `rating` (0.5–10 in 0.5 steps, or `null`)
- `media` object (`tmdbId`, `title`, `posterPath`, `releaseYear`, `translationFallback`)
- optional `review` object (`id`, `content`, `containsSpoilers`, `createdAt`) or `null`
- `tags`: public array of the entry's diary tags (may be `[]`); the private diary note is never included

## Serials Progress payload (`/serials/:tmdbId`)

Key fields:

- `series` basic info: `id`, `tmdbId`, `title`, `posterPath`, `numberOfSeasons`, `numberOfEpisodes`, `translationFallback`
  - `numberOfEpisodes` excludes season 0 (Specials) — only regular aired seasons are counted.
- `series.id` is Interis' internal id (`0` if the series isn't cached locally yet).
- `viewerTracking` progress (always an object; counts are `0` when the user hasn't tracked the series):
  - `watchedEpisodesCount`: total count of watched episodes in regular seasons.
  - `watchedEpisodes[]` list: `{ seasonNumber, episodeNumber }` mappings (regular seasons).
  - `watchedSpecialEpisodesCount`: watched episodes in season 0 (Specials).
  - `currentEpisode` (Up Next): `{ seasonNumber, episodeNumber, name }` or `null` if series completed.
  - interaction aggregations: `ratingsCount`, `likesCount`, `reviewsCount`.
- `seasons[]` array list (includes season 0 Specials when TMDB has them; `[]` if TMDB details are unavailable): `seasonNumber`, `name`, `episodeCount`, `translationFallback`, and season-level `viewerInteraction` object (`watched`, `liked`, `rating`, `hasReview`, `watchedEpisodeCount`: episodes watched in that season, including Specials for season 0).

## Currently Watching payload (`/serials/currently-watching`)

An array of in-progress series, most recently watched first. Key fields per item:

- series info: `tmdbId`, `title`, `posterPath`, `backdropPath`, `firstAirYear`, `numberOfSeasons`, `numberOfEpisodes`, `translationFallback`
  - `numberOfEpisodes` excludes season 0 (Specials).
- progress: `watchedEpisodesCount`, `progressPercent` (0–100, rounded)
- `lastWatchedAt`: ISO 8601 timestamp of the most recently watched episode.
- `currentEpisode` (Up Next): `{ seasonNumber, episodeNumber, name, translationFallback }`, or `null` if the cached episode total is behind TMDB's true count.

## Watched Movies payload (`/movies/watched`)

Same row shape as [Interaction rows](#interaction-rows-likes-watchlist) above, but movie-only (`mediaType` is always `"movie"`) and filtered to the movie interaction's `isWatched` flag rather than `liked`/`watchlisted`.

## Watched Serials payload (`/serials/watched`)

An array of fully watched series (`mediaType` always `"tv"`). Key fields per item:

- series info: `tmdbId`, `title`, `posterPath`, `backdropPath`, `firstAirYear`, `numberOfSeasons`, `numberOfEpisodes`, `translationFallback`
- `lastInteractionAt`: when the series was completed (or last touched since).

No episode-level progress fields — this lists series whose watch status is `completed`: marked watched, logged, or finished episode by episode. For per-episode detail on one series, use [Serials Progress](/api/endpoints/serials-progress/).
