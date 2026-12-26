---
name: add-theme
description: Add a new visual theme to Interis end-to-end — shared theme package data, generated web artifacts, backend whitelist, theme tests and CSS overrides. Use when the user says "add a theme", "create a new theme", "/add-theme", or asks to implement a specific colour scheme.
---

# Add Theme — Interis

Follow `ADDING-THEMES.md` in the project root — it is the canonical reference with the full token list and design tips. Theme IDs, picker metadata and token values live in the platform-neutral `@interis/theme` package (`packages/theme/src/`), and the web CSS/public registry are generated from it.

## Before starting

Confirm the theme ID with the user if not already provided. Rules:
- Lowercase alphanumeric + hyphens only: `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`
- Max 64 characters, no spaces, no uppercase
- Must be unique (check `packages/theme/src/ids.ts`)

Also confirm: is this a dark theme, light theme, or does it support both? A hidden theme also needs `secret: true` and an entry in `SECRET_THEME_IDS`.

---

## Step 1 — Add the theme ID

**File:** `packages/theme/src/ids.ts`

Add the id to `SUPPORTED_THEME_IDS` (or change `DEFAULT_THEME_ID` if it becomes the new default):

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

The `ThemeId` type, backend validation in `apps/api/src/modules/users/constants/theme.constants.ts`, web types and Zod validation all derive from this package — do not add a theme id directly to those consumers.

---

## Step 2 — Add picker metadata

**File:** `packages/theme/src/registry.ts`

Add the entry to `THEME_REGISTRY` with `id`, `label`, `description`, `favicon` and `preview` (`mode` plus four `swatches`: bg, surface, primary, film). Add `secret: true` and include the id in `SECRET_THEME_IDS` in `ids.ts` to keep a theme out of the picker until the viewer unlocks it (like `red-room`).

Also add the localized picker descriptions: copy the English `description` into `apps/web/src/locales/en/themes.ts`, translate it into `apps/web/src/locales/tr/themes.ts`, and map the theme id to its catalogue key in `apps/web/src/features/theme/theme-descriptions.ts`. `theme-registry.test.ts` verifies the English catalogue matches the package registry description.

---

## Step 3 — Add token values

**File:** `packages/theme/src/tokens.ts`

Add a `"your-theme-id"` entry with every token key that the non-default themes define (copy an existing theme such as `nitrate` and adjust the values). Keys omit the leading `--`; values are CSS value strings (hex/rgba, gradients, font stacks, numbers). Keep the derived library names in step with the roles (`background: <bg>`, `card: <surface>`, `border: <line-strong over bg>`, `module-movie: <film>`, `module-serial: <series>`, …). The default theme also keeps the shared extras (`slate`, `ease-out`, `radius` and anything else only it defines).

Optional visual effects keyed by `data-theme-id` (brand overrides, animations, `.duotone`, `.slate`) can still be added in `apps/web/src/index.css` under `@layer utilities`/`@keyframes`/`@supports`, and an optional theme-switch reveal signature goes in `apps/web/src/theme-transitions.css` keyed by `data-theme-transition` (see `ADDING-THEMES.md`). If the theme names a new font in `theme-body-font` / `theme-display-font` / `theme-kicker-font`, add the `@fontsource` package and import it in `apps/web/src/main.tsx`; `typography.test.ts` checks every named first family is loaded.

---

## Step 4 — Generate web CSS and the public registry

From the repo root:

```bash
pnpm themes:sync     # writes apps/web/src/theme-tokens.css + apps/web/public/theme-registry.js
pnpm audit:themes    # verifies generated files and theme data
```

Commit both generated files. Never edit `theme-tokens.css` or `theme-registry.js` by hand; edit `packages/theme` and rerun the sync.

---

## Step 5 — Update the theme lists in web tests

**Files:** `apps/web/tests/unit/features/theme/theme-registry.test.ts` and `apps/web/tests/unit/features/settings/settings-theme.test.tsx`

Add your theme ID to `THEME_IDS` in both. The registry test asserts `listThemes()` returns exactly this list and runs the contrast check over `ALL_THEME_IDS` (`THEME_IDS` plus the secret theme); the settings test checks every theme gets a tile, deriving its tile count from the lists. The settings picker (`ThemePreviewCard.tsx` in `features/settings/components/preferences/`), the shared profile/guest picker (`ThemeOptionList.tsx` in `features/preferences/components/`) and backend/web validation read IDs, labels and preview metadata from `@interis/theme`; theme descriptions come from the web `themes` catalogue mapped in `theme-descriptions.ts` as described in Step 2.

---

## Step 6 — Verify

After all steps are done, run:

```bash
# from the repo root
pnpm themes:sync
pnpm audit:themes
pnpm --filter @interis/api typecheck
pnpm --filter @interis/web typecheck
pnpm --filter @interis/web lint
pnpm --filter @interis/web test
pnpm --filter @interis/web build
pnpm audit:repo
```

Fix any type errors before reporting done.

Then manually verify by running both servers (`pnpm dev` from the repo root) and:
1. Log in
2. Go to Settings → Preferences (`/settings/preferences`)
3. Select the new theme — it should appear in the picker
4. Confirm it applies immediately with no flash
5. Reload — theme should persist
6. Check navbar, modals, and card backgrounds all use the new colours

---

## Retiring a theme

Follow the retiring section in `ADDING-THEMES.md`:

1. Move its id from `SUPPORTED_THEME_IDS` to `LEGACY_THEME_IDS` in `packages/theme/src/ids.ts` (or add an old → new mapping in `RENAMED_THEME_IDS` if it has a direct successor; replacing a theme also needs a data migration for `profile.theme`).
2. Remove its entry from `THEME_REGISTRY` and `THEME_TOKENS`; keep any legacy visual overrides only if still needed.
3. Run `pnpm themes:sync` and `pnpm audit:themes`.
4. Remove its id from the web test `THEME_IDS` lists. Users with a legacy id silently fall back to the default (or its renamed successor); no DB migration is needed for an ordinary retirement.
