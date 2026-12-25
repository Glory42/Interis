---
title: Diary
description: Read a user's public diary entries across movies and TV.
---

## Endpoint

```txt
GET /api/public/:username/diary?limit=50&offset=0
```

## Path params

| Param | Type | Required | Description |
| --- | --- | --- | --- |
| `username` | string | yes | Interis username to resolve |

## Query params

| Param | Type | Default | Max | Description |
| --- | --- | ---: | ---: | --- |
| `limit` | number | 50 | 200 | Number of diary rows to return |
| `offset` | number | 0 | 5000 | Number of rows to skip, for paging |
| `locale` | string | `en` | - | Optional locale (`en` or `tr`) for TMDB media text |

Invalid or non-positive `offset` values fall back to `0`.

Optional `locale` query parameter: `en` (default) or `tr` localized media metadata; invalid values fall back to `en`. See [Localization](/api/overview/#localization).

## Response

```json
[
  {
    "id": "entry-id",
    "mediaType": "movie",
    "watchedDate": "2026-01-10",
    "rating": 8,
    "rewatch": false,
    "liked": true,
    "createdAt": "2026-01-10T12:00:00.000Z",
    "updatedAt": "2026-01-10T12:00:00.000Z",
    "media": {
      "tmdbId": 550,
      "title": "Fight Club",
      "posterPath": "/a.jpg",
      "releaseYear": 1999,
      "translationFallback": false
    },
    "review": {
      "id": "review-id",
      "content": "Great rewatch.",
      "containsSpoilers": false,
      "createdAt": "2026-01-10T12:00:00.000Z"
    },
    "tags": []
  }
]
```

### Notes

- Includes both `movie` and `tv` entries.
- Results are merged and sorted by `watchedDate` desc, then `createdAt` desc.
- `review` can be `null` when no linked review exists.
- `rating` is 0.5–10 in 0.5 steps, or `null`.
- `media.releaseYear` is the first-air year for TV entries.
- `liked` is whether the user currently likes the film or series (not the single log).
- `tags` is the entry's public diary tags array (possibly empty); private diary notes are never returned by the public API.

## Empty state behavior

Returns `[]` when diary has no entries.

## Error behavior

- `404` when username does not exist.
- `429` when the public rate limit is exceeded.
- `500` for unexpected server errors.

## Examples

### fetch

```js
const res = await fetch('https://api.interis.gorkemkaryol.dev/api/public/your_username/diary?limit=30');
if (!res.ok) throw new Error(`Diary failed: ${res.status}`);

const diary = await res.json();
```

### cURL

```bash
curl "https://api.interis.gorkemkaryol.dev/api/public/your_username/diary?limit=30"
```

### Practical: page through the diary

```js
async function loadDiaryPage(page, pageSize = 50) {
  const url = `https://api.interis.gorkemkaryol.dev/api/public/your_username/diary?limit=${pageSize}&offset=${page * pageSize}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Diary failed: ${res.status}`);
  return res.json(); // fewer than pageSize rows means you reached the end
}
```

### Practical: isolate rewatch entries

```js
const rewatches = diary.filter((entry) => entry.rewatch);
```

Next: [Activity endpoint](/api/endpoints/activity/)
