import { z } from "zod";
import {
  DEFAULT_THEME_ID,
  SECRET_THEME_IDS,
  SUPPORTED_THEME_IDS,
  THEME_ID_MAX_LENGTH,
  isSecretThemeId,
  normalizeThemeId,
  type ThemeId,
} from "@interis/theme";

export {
  DEFAULT_THEME_ID,
  SECRET_THEME_IDS,
  SUPPORTED_THEME_IDS,
  isSecretThemeId,
  normalizeThemeId,
};
export type { ThemeId };

export const ThemeIdInputSchema = z
  .string()
  .trim()
  .min(1)
  .max(THEME_ID_MAX_LENGTH)
  .transform((themeId): ThemeId => normalizeThemeId(themeId));
