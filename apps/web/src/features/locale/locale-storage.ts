import { localeSchema, type Locale } from "@interis/contracts";

export const LOCALE_STORAGE_KEY = "interis:locale";

const hasDom = (): boolean => typeof window !== "undefined";

export const isSupportedLocale = (value: unknown): value is Locale =>
  localeSchema.safeParse(value).success;

export const readStoredLocale = (): Locale | null => {
  if (!hasDom()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isSupportedLocale(raw) ? raw : null;
  } catch {
    return null;
  }
};

export const writeStoredLocale = (locale: Locale): void => {
  if (!hasDom()) {
    return;
  }

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage disabled: the preference lasts for this page view only.
  }
};
