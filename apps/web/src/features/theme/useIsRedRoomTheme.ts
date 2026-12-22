import { useSyncExternalStore } from "react";
import { DEFAULT_THEME_ID } from "@interis/theme";
import { SECRET_THEME_ID } from "@/features/theme/secret-theme";

const listeners = new Set<() => void>();
let observer: MutationObserver | null = null;

const readActiveThemeId = (): string =>
  typeof document !== "undefined"
    ? (document.documentElement.dataset.themeId ?? DEFAULT_THEME_ID)
    : DEFAULT_THEME_ID;

const notify = (): void => {
  listeners.forEach((listener) => listener());
};

// Theme changes go straight to <html data-theme-id>, so watch that attribute
// instead of threading state through every component that has a holiday detail.
const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  if (!observer && typeof MutationObserver !== "undefined") {
    observer = new MutationObserver(notify);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme-id"] });
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      observer?.disconnect();
      observer = null;
    }
  };
};

const getServerThemeId = (): string => DEFAULT_THEME_ID;

export const useActiveThemeId = (): string =>
  useSyncExternalStore(subscribe, readActiveThemeId, getServerThemeId);

export const useIsRedRoomTheme = (): boolean => useActiveThemeId() === SECRET_THEME_ID;
