---
title: Activity
description: Read a broader user activity feed with a larger default limit.
---

## Endpoint

```txt
GET /api/public/:username/activity?limit=30
```

`/activity` and `/recent` return the same feed item shape. The main difference is limit defaults.

## Path params

| Param | Type | Required | Description |
| --- | --- | --- | --- |
| `username` | string | yes | Interis username to resolve |

## Query params

| Param | Type | Default | Max | Description |
| --- | --- | ---: | ---: | --- |
| `limit` | number | 30 | 100 | Number of feed rows to return |

Optional `locale` query parameter: `en` (default) or `tr` localized media metadata; invalid values fall back to `en`. See [Localization](/api/overview/#localization).

## Response

Returns `FeedItem[]` (same schema as [Recent](/api/endpoints/recent/)).

Common `kind` values include:

- `diary_entry`
- `review`
- `liked_movie`
- `watchlisted_movie`
- `followed_user`
- `created_list`
- `liked_review`
- `commented`
- `post`
- `liked_comment`
- `liked_post`
- `commented_post`

### Season and episode activity

When a user likes or rates a TV season or episode, a `liked_movie` item is emitted. Use `metadata.seasonNumber` and `metadata.episodeNumber` to determine granularity:

- Both `null` → series-level like
- `seasonNumber` set, `episodeNumber` null → season-level like or rating
- Both set → episode-level like or rating

For likes vs. ratings on seasons/episodes: `metadata.rating` is non-null when the action was a rating; it is `null` for a pure like.

### Diary log activity

A `diary_entry` item carries the log's id in `metadata.logId` and the day it was watched in `metadata.watchedDate` (`YYYY-MM-DD`). A log can be backdated, so `watchedDate` can be earlier than the item's `createdAt`. Both fields are `null` for every other activity type.

### List creation activity

When a user creates a list, a `created_list` item is emitted. `metadata.listId` and `metadata.listTitle` are populated with the list's id and name, and the item's `list` field carries the list preview (`id`, `title`, `description`, `isRanked`, `isPublic`, `derivedType`, `itemCount`, `coverImages`). Both metadata fields are `null` and `list` is `null` for every other activity type.

When a user writes a review for a season or episode, a `review` item is emitted with `metadata.seasonNumber` (and optionally `metadata.episodeNumber`) set.

## Empty state behavior

Returns `[]` when the user has no feed items.

## Error behavior

- `404` when username does not exist.
- `429` when the public rate limit is exceeded.
- `500` for unexpected server errors.

## Examples

### fetch

```js
const res = await fetch('https://api.interis.gorkemkaryol.dev/api/public/your_username/activity?limit=40');
if (!res.ok) throw new Error(`Activity failed: ${res.status}`);

const items = await res.json();
```

### cURL

```bash
curl "https://api.interis.gorkemkaryol.dev/api/public/your_username/activity?limit=40"
```

### Practical: timeline rows for review-related events

```js
const reviewTimeline = items.filter((item) =>
  ['review', 'liked_review'].includes(item.kind)
);
```

Related:

- [Recent endpoint](/api/endpoints/recent/)
- [Data Shapes](/reference/data-shapes/)
