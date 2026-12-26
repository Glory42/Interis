# @interis/core

Platform-neutral pure rules shared by the API and web app (and future native clients): no DOM, Node, Bun or database APIs.

- `src/share-meta.ts` — link-preview copy builders, recap share text/card stats, season titles and share-card paths.
- `src/copy-format.ts` — locale-aware number, decimal, percent and decade formatting shared by copy builders.
- `src/share-copy.ts` — locale-aware (`en`/`tr`) share metadata, card stats, recap copy and opt-in `?locale=tr` share-card paths.
- `src/persona-copy.ts` — Year in Review persona names, taglines, descriptions and trait rules in English and Turkish, shared by the API and web story.
- `src/profile-socials.ts` (+ `profile-social-catalog.ts`, `profile-social-platforms.ts`) — profile social platform catalog, link detection, handle/URL normalization, display parsing and socials-patch diffing.
- `src/year-review-rules.ts` — Year in Review year bounds/parsing and section eligibility shared by the API and stats/story views.
- `src/interaction-rules.ts` — Interaction write transitions (implicit watched, watchlist auto-clear, Series status, episode watched updates) shared by the API and web optimistic cache.
- `src/calendar-day.ts` — viewer time zone resolution, local `YYYY-MM-DD` day keys, day arithmetic, air checks and ISO week numbers shared by the API and web.
- `src/feed-rules.ts` — activity-kind list, excerpt truncation, live review metadata fields and pure feed item/group optimistic change rules shared by the API and web cache.

Keep this package dependency-free (or at most type-only) so Bun, Vite, Metro and Cloudflare Workers can all import it directly. Commands:

```bash
pnpm --filter @interis/core typecheck
pnpm --filter @interis/core lint
pnpm --filter @interis/core lint:types
```
