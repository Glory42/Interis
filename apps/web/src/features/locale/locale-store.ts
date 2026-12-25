import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { resolveBootLocale } from "./locale-resolution";
import { isSupportedLocale } from "./locale-storage";

const listeners = new Set<() => void>();

const syncDocumentLanguage = (locale: Locale): void => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
  }
};

let activeLocale: Locale = resolveBootLocale();
syncDocumentLanguage(activeLocale);

export const getActiveLocale = (): Locale => activeLocale;

export const subscribeLocale = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notify = (): void => {
  listeners.forEach((listener) => listener());
};

export const setLocaleState = (next: Locale): void => {
  if (!isSupportedLocale(next)) {
    return;
  }

  activeLocale = next;
  syncDocumentLanguage(next);
  notify();
};

export const resetLocaleStateForTests = (): void => {
  activeLocale = DEFAULT_LOCALE;
  syncDocumentLanguage(DEFAULT_LOCALE);
  notify();
};
