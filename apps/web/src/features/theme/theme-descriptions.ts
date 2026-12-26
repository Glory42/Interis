import type { ThemeId } from "@interis/theme";
import type { TranslationKey } from "@/features/locale/i18n";

// English descriptions are kept in sync with @interis/theme's registry by
// theme-registry.test.ts; Turkish copy lives beside them in tr/themes.ts.
export const THEME_DESCRIPTION_KEYS: Record<ThemeId, TranslationKey> = {
  "rose-pine": "themes.descriptions.rosePine",
  "null-log": "themes.descriptions.nullLog",
  nitrate: "themes.descriptions.nitrate",
  "this-is-cinema": "themes.descriptions.thisIsCinema",
  "red-room": "themes.descriptions.redRoom",
};
