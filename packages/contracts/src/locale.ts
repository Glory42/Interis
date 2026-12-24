import { z } from "zod";

// Supported UI/content locales. Wire values stay short ("en" / "tr"); the
// API maps them to TMDB language tags and the web maps them to Intl tags.
export const LOCALES = ["en", "tr"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const localeSchema = z.enum(LOCALES);

// Accepts BCP-47-style tags such as "tr-TR" or "en-US" and collapses them to a
// supported locale. Anything unsupported or malformed falls back to English.
export const normalizeLocale = (value: unknown): Locale => {
  if (typeof value !== "string") {
    return DEFAULT_LOCALE;
  }

  const primarySubtag = value.trim().toLowerCase().split(/[-_]/, 1)[0];

  return primarySubtag === "tr" ? "tr" : DEFAULT_LOCALE;
};

export const updateLocaleInputSchema = z.object({
  locale: localeSchema,
});

export const localeUpdateResponseSchema = z.object({
  locale: localeSchema,
});

export type UpdateLocaleInput = z.infer<typeof updateLocaleInputSchema>;
export type LocaleUpdateResponse = z.infer<typeof localeUpdateResponseSchema>;
