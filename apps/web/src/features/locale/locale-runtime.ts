import type { Locale } from "@interis/contracts";
import { changeI18nLanguage, i18n } from "./i18n";
import { resolveBootLocale } from "./locale-resolution";
import { isSupportedLocale, writeStoredLocale } from "./locale-storage";
import { setLocaleState } from "./locale-store";

export type SetLocaleOptions = {
  persist?: boolean;
};

// Updates store, i18n and <html lang> together; the switcher handles query
// cache cleanup and router invalidation.
export const setActiveLocale = (
  next: Locale,
  options: SetLocaleOptions = {},
): boolean => {
  if (!isSupportedLocale(next)) {
    return false;
  }

  if (options.persist !== false) {
    writeStoredLocale(next);
  }

  changeI18nLanguage(next);
  setLocaleState(next);
  return true;
};

// Re-resolves the boot locale from storage/browser and applies it. Used at
// app boot and after tests emulate a fresh browser.
export const initializeLocaleRuntime = (): Locale => {
  const resolved = resolveBootLocale();
  changeI18nLanguage(resolved);
  setLocaleState(resolved);
  return resolved;
};

export const resetLocaleRuntimeForTests = (): void => {
  void i18n.changeLanguage("en");
  setLocaleState("en");
};
