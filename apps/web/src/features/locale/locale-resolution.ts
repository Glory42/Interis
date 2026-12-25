import {
  DEFAULT_LOCALE,
  LOCALES,
  normalizeLocale,
  type Locale,
} from "@interis/contracts";
import { isSupportedLocale, readStoredLocale } from "./locale-storage";

const primarySubtag = (tag: string): string =>
  tag.trim().toLowerCase().split(/[-_]/, 1)[0] ?? "";

// Picks the first supported language from a browser preference list; tr/en
// keep their order, other languages are skipped, and nothing supported -> en.
export const resolveLanguageTags = (tags: readonly string[]): Locale => {
  for (const tag of tags) {
    if (typeof tag !== "string") {
      continue;
    }

    const primary = primarySubtag(tag);
    if (!(LOCALES as readonly string[]).includes(primary)) {
      continue;
    }

    const normalized = normalizeLocale(tag);
    if ((LOCALES as readonly string[]).includes(normalized)) {
      return normalized;
    }
  }

  return DEFAULT_LOCALE;
};

export const browserLanguageTags = (): string[] => {
  if (typeof navigator === "undefined") {
    return [];
  }

  const tags: string[] = [];
  if (Array.isArray(navigator.languages)) {
    tags.push(...navigator.languages);
  }
  if (typeof navigator.language === "string") {
    tags.push(navigator.language);
  }
  return tags;
};

export type BootLocaleInput = {
  stored?: Locale | null;
  languages?: readonly string[];
  language?: string;
};

// Resolution order: stored guest preference -> browser languages -> en.
// A logged-in profile locale overrides this later once /api/users/me resolves.
export const resolveBootLocale = (input: BootLocaleInput = {}): Locale => {
  const stored =
    input.stored !== undefined ? input.stored : readStoredLocale();
  if (isSupportedLocale(stored)) {
    return stored;
  }

  const tags =
    input.languages !== undefined || input.language !== undefined
      ? [
          ...(input.languages ?? []),
          ...(input.language ? [input.language] : []),
        ]
      : browserLanguageTags();
  return resolveLanguageTags(tags);
};
