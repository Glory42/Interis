# Adding a New Theme

This guide walks through every change required to add a new theme to Interis. Theme IDs, picker metadata and token values live in one workspace package, and the web artifacts are generated from it.

## How the theme system works

### Architecture overview

```
User selects theme in Settings
         |
         v
Frontend sets <html data-theme-id="…"> (optimistic update)
         |
         v
PUT /api/users/me/theme  ->  Backend validates themeId and stores profile.theme
         |
         v
Frontend persists the id to localStorage; on the next load the startup
script in index.html reads window.__THIS_IS_CINEMA_* from public/theme-registry.js
and sets data-theme-id before React renders
```

### Key concepts

- **Theme ID**: a kebab-case string (e.g. `rose-pine`, `null-log`, `nitrate`) identifying a theme.
- **Single source of truth**: `packages/theme` (`@interis/theme`):
  - `src/ids.ts` — `SUPPORTED_THEME_IDS`, `DEFAULT_THEME_ID`, `SECRET_THEME_IDS`, `RENAMED_THEME_IDS`, `LEGACY_THEME_IDS`, normalization.
  - `src/registry.ts` — picker metadata: label, description, favicon, preview mode/swatches, `secret`.
  - `src/tokens.ts` — full token values for every theme, keyed by custom-property name without the leading `--`.
- **Generated web artifacts**: `pnpm themes:sync` (run from the repo root) writes
  - `apps/web/src/theme-tokens.css` — the `:root` / `:root[data-theme-id="…"]` / `[data-theme-preview="…"]` token blocks, imported by `apps/web/src/index.css`;
  - `apps/web/public/theme-registry.js` — the pre-hydration registry/default/renamed globals.
  Never edit either generated file by hand; edit `packages/theme` and rerun the sync. `pnpm audit:themes` fails when generated files drift from the package.
- **Backend**: `apps/api/src/modules/users/constants/theme.constants.ts` re-exports IDs/normalization from `@interis/theme` and adds the Zod `ThemeIdInputSchema`. The stored `profile.theme` still uses the same IDs.
- **Frontend runtime**: `apps/web/src/features/theme/theme-registry.ts` consumes IDs, rename/legacy maps and fallback metadata from `@interis/theme`, while still reading the generated public registry script the browser loads before React.
- **Native clients**: import `@interis/theme` and read `THEME_REGISTRY` / `THEME_TOKENS` directly (plain TS/JSON, no DOM/CSS APIs).
- **Supported themes**: one whitelist in `@interis/theme`; backend and web derive from it.
- **Legacy and renamed themes**: retired IDs map to the default theme; renamed IDs (`RENAMED_THEME_IDS`) map to their successor.
- **Theme-specific CSS effects** (scanlines, glitch animation, snow, extra selectors such as `.duotone`/`.slate`) still live in `apps/web/src/index.css` under `@layer utilities`/`@keyframes`, keyed by `data-theme-id`.

### Colour roles

Every theme block defines the same role/library tokens. Components should use these.

| Role | Meaning |
| --- | --- |
| `--bg`, `--surface`, `--raised` | page, cards and panels, popovers and inputs |
| `--fg`, `--muted-foreground`, `--faint` | body text, secondary text, decorative only (not for text) |
| `--line`, `--line-strong` | hairlines and stronger borders |
| `--primary`, `--primary-foreground` | the action colour and text on it |
| `--film`, `--series` | film and TV identity |
| `--like`, `--danger`, `--warning`, `--success` | states |
| `--grain` | grain opacity for backdrops |

Each theme also sets the shadcn/library names (`--background`, `--card`, `--border`, `--module-movie`, …), navbar/hero/modal tokens and typography (`--theme-body-font`, `--theme-display-font`, `--theme-kicker-font`). `--slate` and `--ease-out` are defined in the default theme and inherited by the others.

`apps/web/tests/unit/features/theme/theme-registry.test.ts` reads the generated `apps/web/src/theme-tokens.css` and checks contrast for every id in its `THEME_IDS` list.

---

## Step-by-step guide

### Step 1: Add the theme ID

**File:** `packages/theme/src/ids.ts`

Add your id to `SUPPORTED_THEME_IDS` (or change `DEFAULT_THEME_ID` if making it the new default):

```ts
export const SUPPORTED_THEME_IDS = [
  "rose-pine",
  "null-log",
  "nitrate",
  "this-is-cinema",
  "red-room",
  "your-theme-id",
] as const;
```

Theme ids must match `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`, max 64 chars, lowercase with hyphens. The `ThemeId` type, backend constants, web types and Zod validation follow automatically.

### Step 2: Add picker metadata

**File:** `packages/theme/src/registry.ts`

Add the entry to `THEME_REGISTRY`:

```ts
"your-theme-id": {
  id: "your-theme-id",
  label: "Your Theme Name",
  description: "One line on the palette and what each colour means.",
  favicon: "/favicons/your-theme-id.svg",
  preview: {
    mode: "dark", // or "light"
    swatches: ["#bg", "#surface", "#primary", "#film"],
  },
},
```

Add `secret: true` and include the id in `SECRET_THEME_IDS` in `ids.ts` to keep a theme out of the picker until the viewer unlocks it (like `red-room`).

Also add the localized picker descriptions: copy the English `description` into `apps/web/src/locales/en/themes.ts`, translate it into `apps/web/src/locales/tr/themes.ts`, and map the theme id to its catalogue key in `apps/web/src/features/theme/theme-descriptions.ts`. `theme-registry.test.ts` verifies the English catalogue matches the package registry description.

### Step 3: Add token values

**File:** `packages/theme/src/tokens.ts`

Add a `"your-theme-id"` entry with every token key that the non-default themes define (copy an existing theme such as `nitrate` and adjust the values). Keys omit the leading `--`; values are CSS value strings (hex/rgba, gradients, font stacks, numbers). Keep the derived library names in step with the roles (`background: <bg>`, `card: <surface>`, `border: <line-strong over bg>`, `module-movie: <film>`, `module-serial: <series>`, …). The default theme also keeps the shared extras (`slate`, `ease-out`, `radius` and anything else only it defines).

Optional visual effects keyed by `data-theme-id` (brand overrides, animations, `.duotone`, `.slate`) can still be added in `apps/web/src/index.css` under `@layer utilities`/`@keyframes`/`@supports`. If the theme names a new font in `theme-body-font` / `theme-display-font` / `theme-kicker-font`, add the `@fontsource` package and import it in `apps/web/src/main.tsx`; `typography.test.ts` checks every named first family is loaded.

Theme-switch transitions are driven by `data-theme-transition="<target-theme-id>"` while `document.startViewTransition` runs. `apps/web/src/theme-transitions.css` holds each theme's reveal keyframes (with the base crossfade as fallback); add a `:root[data-theme-transition="your-theme-id"]` block + `::view-transition-old/new(root)` rules there for a theme-specific switch signature.

### Step 4: Generate web CSS and the public registry

From the repo root:

```bash
pnpm themes:sync     # writes apps/web/src/theme-tokens.css + apps/web/public/theme-registry.js
pnpm audit:themes    # verifies generated files and theme data
```

Commit both generated files. Do not edit `theme-tokens.css` or `theme-registry.js` directly.

### Step 5: Update the theme lists in web tests

**Files:** `apps/web/tests/unit/features/theme/theme-registry.test.ts` and `apps/web/tests/unit/features/settings/settings-theme.test.tsx`

Add your theme ID to `THEME_IDS` in both. The registry test asserts `listThemes()` returns exactly this list and runs the contrast check over `ALL_THEME_IDS` (`THEME_IDS` plus the secret theme); the settings test checks every theme gets a tile, deriving its tile count from the lists. The settings tiles (`ThemePreviewCard.tsx` in `features/settings/components/preferences/`), the shared profile/guest picker (`ThemeOptionList.tsx` in `features/preferences/components/`) and backend/web validation read IDs, labels and preview metadata from `@interis/theme`; theme descriptions come from the web `themes` catalogue mapped in `theme-descriptions.ts` as described in Step 2.

### Step 6: Verify

```bash
pnpm --filter @interis/api typecheck
pnpm --filter @interis/web typecheck
pnpm --filter @interis/web lint
pnpm --filter @interis/web test
pnpm --filter @interis/web build
pnpm audit:repo
```

Then test manually: start both services (`pnpm dev`), log in, open Settings → Preferences (`/settings/preferences`), select the theme and confirm it applies immediately without flash, persists after reload, switches correctly after signing in on another browser, and renders navbar/modals/pills/buttons with readable contrast.

---

## File checklist

| File | Change |
| --- | --- |
| `packages/theme/src/ids.ts` | Add id to `SUPPORTED_THEME_IDS` (and secret/renamed/legacy maps as needed) |
| `packages/theme/src/registry.ts` | Add label, description, favicon, preview swatches and optional `secret` |
| `apps/web/src/locales/en/themes.ts` + `apps/web/src/locales/tr/themes.ts` | Add the English/Turkish localized picker descriptions |
| `apps/web/src/features/theme/theme-descriptions.ts` | Map the theme id to its `themes.descriptions.*` locale key |
| `packages/theme/src/tokens.ts` | Add every role/library/theme token value |
| `apps/web/src/theme-tokens.css` | **Generated** by `pnpm themes:sync` |
| `apps/web/public/theme-registry.js` | **Generated** by `pnpm themes:sync` |
| `apps/web/src/index.css` | Optional only: theme-specific selector/keyframe overrides |
| `apps/web/src/theme-transitions.css` | Optional: the theme's switch transition signature keyed by `data-theme-transition` |
| `apps/web/src/main.tsx` | Only if the theme introduces a new font family |
| `apps/web/tests/unit/features/theme/theme-registry.test.ts` | Add id to `THEME_IDS` |
| `apps/web/tests/unit/features/settings/settings-theme.test.tsx` | Add id to `THEME_IDS` |

Do not edit `apps/api/src/modules/users/constants/theme.constants.ts` or `apps/web/src/features/theme/theme-registry.ts` to add a theme — they consume `@interis/theme`.

---

## Retiring a theme

To retire a theme without breaking users who have it saved:

1. Move its id from `SUPPORTED_THEME_IDS` to `LEGACY_THEME_IDS` in `packages/theme/src/ids.ts`.
2. Remove its entry from `THEME_REGISTRY` (and `THEME_TOKENS`; keep any legacy visual overrides only if still needed).
3. Run `pnpm themes:sync` and `pnpm audit:themes`.
4. Remove its id from the web test `THEME_IDS` lists; users with the old theme saved silently fall back to the default (unknown ids map to default), and it disappears from the picker.

To **replace** a theme instead (as Nitrate replaced Tokyo Night), add the old→new mapping to `RENAMED_THEME_IDS` in `packages/theme/src/ids.ts`, run `pnpm themes:sync`, and add a data migration that rewrites `profile.theme` (see `apps/api/drizzle/0061_nitrate_theme.sql`).

---

## No database migration needed

Adding a regular theme needs no schema change: `profile.theme` is a text column and the backend normalizes unknown/legacy IDs to the default at the API boundary.
