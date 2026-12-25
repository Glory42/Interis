---
title: Serials Watched
description: Read a user's fully watched TV series.
---

## Endpoint

```txt
GET /api/public/:username/serials/watched?limit=50
```

Returns TV series whose watch status is **completed**: marked watched (watch toggle or a diary log), or finished by checking every regular episode. For series that are started but not finished, see [Serials Currently Watching](/api/endpoints/serials-currently-watching/).

## Path params

| Param | Type | Required | Description |
| --- | --- | --- | --- |
| `username` | string | yes | Interis username to resolve |

## Query params

| Param | Type | Default | Max | Description |
| --- | --- | ---: | ---: | --- |
| `limit` | number | 50 | 200 | Number of watched series to return |

Optional `locale` query parameter: `en` (default) or `tr` localized media metadata; invalid values fall back to `en`. See [Localization](/api/overview/#localization).

## Response

```json
[
  {
    "tmdbId": 1396,
    "title": "Breaking Bad",
    "posterPath": "/gg40uwtwFcYRL5O4YKwtqqMK5AY.jpg",
    "backdropPath": "/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    "firstAirYear": 2008,
    "numberOfSeasons": 5,
    "numberOfEpisodes": 62,
    "mediaType": "tv",
    "lastInteractionAt": "2026-01-10T12:00:00.000Z"
  }
]
```

### Notes

- "Watched" means the series' watch status is `completed`, whether the user marked it watched, logged it, or checked every regular episode.
- Sorted by `lastInteractionAt` descending (most recently completed first).
- Does not include per-season/episode progress. For that level of detail on one specific series, see [Serials Progress](/api/endpoints/serials-progress/).

## Empty state behavior

Returns `[]` when the user hasn't completed any series.

## Error behavior

- `404` when the user does not exist.
- `429` when the public rate limit is exceeded.
- `500` for unexpected server errors.

## Examples

### fetch

```js
const res = await fetch('https://api.interis.gorkemkaryol.dev/api/public/your_username/serials/watched?limit=20');
if (!res.ok) throw new Error(`Serials Watched failed: ${res.status}`);

const watched = await res.json();
```

### cURL

```bash
curl "https://api.interis.gorkemkaryol.dev/api/public/your_username/serials/watched?limit=20"
```

Related: [Movies Watched](/api/endpoints/movies-watched/) · [Serials Currently Watching](/api/endpoints/serials-currently-watching/)
