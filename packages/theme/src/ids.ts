export const SUPPORTED_THEME_IDS = [
  "rose-pine",
  "null-log",
  "nitrate",
  "this-is-cinema",
  "red-room",
] as const;

export type ThemeId = (typeof SUPPORTED_THEME_IDS)[number];

export const DEFAULT_THEME_ID: ThemeId = "rose-pine";

// Themes that stay hidden behind an unlock (see ADDING-THEMES.md).
export const SECRET_THEME_IDS = ["red-room"] as const satisfies readonly ThemeId[];

export const THEME_ID_MAX_LENGTH = 64;

const THEME_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const SUPPORTED_THEME_ID_SET = new Set<string>(SUPPORTED_THEME_IDS);
const SECRET_THEME_ID_SET = new Set<string>(SECRET_THEME_IDS);

// Retired ids that have a direct successor rather than the default.
export const RENAMED_THEME_IDS: Record<string, ThemeId> = {
  "tokyo-night": "nitrate",
};

export const LEGACY_THEME_IDS = [
  "marquee",
  "amoled",
  "gruvbox",
  "arkheion",
  "amber-signal",
  "goth",
  "catppuccin-mocha",
  "catppuccin-latte",
  "nord-dark",
  "nord-light",
  "sunset",
  "github-dark",
  "github-light",
  "starwars",
  "dune",
  "person-of-interest",
  "lotr",
  "graduation",
  "hannibal",
  "spiderman",
  "superman",
  "batman",
  "optimus-prime",
  "doctor-who",
  "got",
] as const;

const LEGACY_THEME_ID_SET = new Set<string>(LEGACY_THEME_IDS);

export const isSupportedThemeId = (value: string): value is ThemeId =>
  SUPPORTED_THEME_ID_SET.has(value);

export const isSecretThemeId = (themeId: string): boolean => SECRET_THEME_ID_SET.has(themeId);

export const isLegacyThemeId = (themeId: string): boolean => LEGACY_THEME_ID_SET.has(themeId);

export const normalizeThemeId = (rawThemeId: string): ThemeId => {
  const normalizedThemeId = rawThemeId.trim().toLowerCase();

  if (
    normalizedThemeId.length === 0 ||
    normalizedThemeId.length > THEME_ID_MAX_LENGTH ||
    !THEME_ID_PATTERN.test(normalizedThemeId)
  ) {
    return DEFAULT_THEME_ID;
  }

  const renamedThemeId = RENAMED_THEME_IDS[normalizedThemeId];
  if (renamedThemeId) {
    return renamedThemeId;
  }

  if (LEGACY_THEME_ID_SET.has(normalizedThemeId)) {
    return DEFAULT_THEME_ID;
  }

  if (SUPPORTED_THEME_ID_SET.has(normalizedThemeId)) {
    return normalizedThemeId as ThemeId;
  }

  return DEFAULT_THEME_ID;
};
