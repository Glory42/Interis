import { useSyncExternalStore } from "react";
import { SECRET_THEME_IDS, THEME_REGISTRY } from "@interis/theme";

export const SECRET_THEME_ID = SECRET_THEME_IDS[0];

export const SECRET_THEME_LABEL = THEME_REGISTRY[SECRET_THEME_ID].label;

export const SECRET_THEME_STORAGE_KEY = "tic-secret-theme-unlocked";

export const SECRET_THEME_PENDING_SAVE_KEY = "tic-secret-theme-pending-save";

const listeners = new Set<() => void>();

const hasDom = (): boolean => typeof window !== "undefined";

const readFlag = (key: string): boolean => {
  if (!hasDom()) {
    return false;
  }

  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
};

const writeFlag = (key: string, isSet: boolean): void => {
  if (!hasDom()) {
    return;
  }

  try {
    if (isSet) {
      window.localStorage.setItem(key, "1");
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Storage disabled: flags only live for this page view.
  }
};

export const isSecretThemeUnlocked = (): boolean =>
  readFlag(SECRET_THEME_STORAGE_KEY);

// Unlocks the secret theme for this browser; returns false when it was already unlocked.
export const unlockSecretTheme = (): boolean => {
  if (isSecretThemeUnlocked()) {
    return false;
  }

  writeFlag(SECRET_THEME_STORAGE_KEY, true);
  listeners.forEach((listener) => listener());
  return true;
};

// Locks the secret theme again in this browser; returns false when it was already locked.
export const lockSecretTheme = (): boolean => {
  if (!isSecretThemeUnlocked()) {
    return false;
  }

  writeFlag(SECRET_THEME_STORAGE_KEY, false);
  listeners.forEach((listener) => listener());
  return true;
};

// A guest unlocked the theme, so the next account that signs in on this browser should save it.
export const hasPendingSecretThemeSave = (): boolean =>
  readFlag(SECRET_THEME_PENDING_SAVE_KEY);

export const markPendingSecretThemeSave = (): void => {
  writeFlag(SECRET_THEME_PENDING_SAVE_KEY, true);
};

export const clearPendingSecretThemeSave = (): void => {
  writeFlag(SECRET_THEME_PENDING_SAVE_KEY, false);
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useSecretThemeUnlocked = (): boolean =>
  useSyncExternalStore(subscribe, isSecretThemeUnlocked, () => false);
