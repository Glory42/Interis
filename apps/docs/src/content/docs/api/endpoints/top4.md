---
title: Top 4
description: Read top picks grouped by Interis categories.
---

## Endpoint

```txt
GET /api/public/:username/top4
```

Returns user top picks grouped by category.

## Path params

| Param | Type | Required | Description |
| --- | --- | --- | --- |
| `username` | string | yes | Interis username to resolve |

## Query params

None.

Optional `locale` query parameter: `en` (default) or `tr` localized media metadata; invalid values fall back to `en`. See [Localization](/api/overview/#localization).

## Response

```json
{
  "categories": [
    {
      "id": 1,
      "key": "movie",
      "supported": true,
      "items": [
        {
          "slot": 1,
          "mediaType": "movie",
          "mediaSource": "tmdb",
          "mediaSourceId": "550",
          "entityId": 123,
          "tmdbId": 550,
          "title": "Fight Club",
          "posterPath": "/a.jpg",
          "releaseYear": 1999
        }
      ]
    },
    {
      "id": 2,
      "key": "serial",
      "supported": true,
      "items": []
    }
  ]
}
```

### Notes

- Categories are currently fixed to `movie` (`id: 1`) and `serial` (`id: 2`), always in that order.
- Each category holds at most 4 items, sorted by `slot`.
- Item `mediaType` is `"movie"` in the `movie` category and `"tv"` in the `serial` category.
- `entityId` is Interis' internal id for the cached title; it is `null` when the title isn't cached locally.
- `tmdbId` is `null` for non-TMDB records; `title`, `posterPath` and `releaseYear` can be `null` too.

## Empty state behavior

- Existing users still receive `categories`.
- A category with no picks returns `items: []`.

## Error behavior

- `404` when username does not exist.
- `429` when the public rate limit is exceeded.
- `500` for unexpected server errors.

## Examples

### fetch

```js
const res = await fetch(`https://api.interis.gorkemkaryol.dev/api/public/your_username/top4`);
if (!res.ok) throw new Error(`Top4 failed: ${res.status}`);

const data = await res.json();
const movie = data.categories.find((category) => category.key === 'movie');
console.log(movie?.items ?? []);
```

### cURL

```bash
curl "https://api.interis.gorkemkaryol.dev/api/public/your_username/top4"
```

### Practical: map categories into sections

```js
function toTopPickSections(response) {
  return response.categories.map((category) => ({
    key: category.key,
    heading: category.key === 'movie' ? 'Top 4 Movies' : 'Top 4 Series',
    items: category.items,
  }));
}
```

Next: [Recent endpoint](/api/endpoints/recent/)
