import type { Locale } from "@interis/contracts";
import { changeI18nLanguage, i18n } from "./i18n";
import { resolveBootLocale } from "./locale-resolution";
import { isSupportedLocale, writeStoredLocale } from "./locale-storage";
import { getActiveLocale, setLocaleState } from "./locale-store";

export type SetLocaleOptions = {
  persist?: boolean;
};

const LOCALE_SWAP_TRANSITION_MS = 260;

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The copy updates in place, so a short fade on the app shell softens the swap
// without delaying it; skipping it for reduced motion keeps the change instant.
const playLocaleSwapTransition = (): void => {
  if (typeof document === "undefined" || prefersReducedMotion()) {
    return;
  }

  const root = document.getElementById("root");
  if (!root || typeof root.animate !== "function") {
    return;
  }

  root.animate([{ opacity: 0.55 }, { opacity: 1 }], {
    duration: LOCALE_SWAP_TRANSITION_MS,
    easing: "cubic-bezier(0.2, 0.75, 0.2, 1)",
  });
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

  const previous = getActiveLocale();
  if (options.persist !== false) {
    writeStoredLocale(next);
  }

  changeI18nLanguage(next);
  setLocaleState(next);
  if (previous !== next) {
    playLocaleSwapTransition();
  }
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
