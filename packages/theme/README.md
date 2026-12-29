# @interis/theme

Platform-neutral theme data for Interis web, API and native clients.

```ts
import {
  DEFAULT_THEME_ID,
  SUPPORTED_THEME_IDS,
  THEME_REGISTRY,
  THEME_TOKENS,
  normalizeThemeId,
} from "@interis/theme";
```

- `src/ids.ts` — supported IDs, default, secret IDs, renamed/legacy maps and normalization.
- `src/registry.ts` — picker metadata (labels, descriptions, favicons, preview swatches).
- `src/tokens.ts` — full token values per theme, keyed by custom-property name without the leading `--`.
  Values are plain strings/numbers (no CSS or DOM APIs are used in this package).
- `src/wrap-card-palettes.ts` — persona and site-theme share card palettes shared by the API renderer and web share-theme picker.

Web files `apps/web/src/theme-tokens.css` and `apps/web/public/theme-registry.js` are generated from this package with `pnpm themes:sync`; do not edit them by hand. `pnpm audit:themes` verifies the generated files and theme data stay in sync.
