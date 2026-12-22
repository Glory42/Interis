import type { ThemeDefinition, ThemeId } from "@interis/theme";

declare global {
  interface Window {
    __THIS_IS_CINEMA_THEME_REGISTRY__?: Record<string, ThemeDefinition>;
    __THIS_IS_CINEMA_DEFAULT_THEME_ID__?: ThemeId;
    __THIS_IS_CINEMA_RENAMED_THEME_IDS__?: Record<string, ThemeId>;
  }
}

export {};
