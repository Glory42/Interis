import {
  DEFAULT_THEME_ID,
  RENAMED_THEME_IDS,
  SUPPORTED_THEME_IDS,
  THEME_REGISTRY,
  isLegacyThemeId,
  isSupportedThemeId,
  type ThemeDefinition,
} from "@interis/theme";
import { isSecretThemeUnlocked } from "@/features/theme/secret-theme";

export type { ThemeDefinition, ThemePreview } from "@interis/theme";

const fallbackTheme: ThemeDefinition = THEME_REGISTRY[DEFAULT_THEME_ID];

const getWindowRegistry = (): Record<string, ThemeDefinition> | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const registry = window.__THIS_IS_CINEMA_THEME_REGISTRY__;
  if (!registry || Object.keys(registry).length === 0) {
    return null;
  }

  return registry;
};

const normalizeThemeIdInput = (rawThemeId: unknown): string | null => {
  if (typeof rawThemeId !== "string") {
    return null;
  }

  const normalizedThemeId = rawThemeId.trim().toLowerCase();
  if (normalizedThemeId.length === 0) {
    return null;
  }

  return RENAMED_THEME_IDS[normalizedThemeId] ?? normalizedThemeId;
};

export const getThemeRegistry = (): Record<string, ThemeDefinition> => {
  return getWindowRegistry() ?? { [fallbackTheme.id]: fallbackTheme };
};

export const getDefaultThemeId = (): string => {
  const registry = getThemeRegistry();
  const configuredDefault = normalizeThemeIdInput(
    typeof window !== "undefined"
      ? window.__THIS_IS_CINEMA_DEFAULT_THEME_ID__
      : undefined,
  );

  if (
    configuredDefault &&
    isSupportedThemeId(configuredDefault) &&
    registry[configuredDefault]
  ) {
    return configuredDefault;
  }

  if (registry[DEFAULT_THEME_ID]) {
    return DEFAULT_THEME_ID;
  }

  return Object.keys(registry)[0] ?? fallbackTheme.id;
};

export const listThemes = (includeSecret = isSecretThemeUnlocked()): ThemeDefinition[] => {
  const registry = getThemeRegistry();
  const supportedThemes = SUPPORTED_THEME_IDS.map(
    (themeId) => registry[themeId],
  ).filter(
    (theme): theme is ThemeDefinition =>
      Boolean(theme) && (includeSecret || !theme.secret),
  );

  return supportedThemes.length > 0 ? supportedThemes : [fallbackTheme];
};

export const resolveThemeId = (rawThemeId: unknown): string => {
  const registry = getThemeRegistry();
  const normalizedThemeId = normalizeThemeIdInput(rawThemeId);

  if (
    normalizedThemeId &&
    isSupportedThemeId(normalizedThemeId) &&
    registry[normalizedThemeId]
  ) {
    return normalizedThemeId;
  }

  if (normalizedThemeId && isLegacyThemeId(normalizedThemeId)) {
    return registry[DEFAULT_THEME_ID] ? DEFAULT_THEME_ID : getDefaultThemeId();
  }

  if (registry[DEFAULT_THEME_ID]) {
    return DEFAULT_THEME_ID;
  }

  return getDefaultThemeId();
};

export const getThemeById = (rawThemeId: unknown): ThemeDefinition => {
  const resolvedThemeId = resolveThemeId(rawThemeId);
  return getThemeRegistry()[resolvedThemeId] ?? fallbackTheme;
};

export const getThemeFaviconHref = (rawThemeId: unknown): string =>
  getThemeById(rawThemeId).favicon ?? fallbackTheme.favicon ?? "";
