import {
  getDefaultThemeId,
  getThemeById,
  getThemeRegistry,
  resolveThemeId,
} from "@/features/theme/theme-registry";
import {
  SECRET_THEME_ID,
  hasPendingSecretThemeSave,
  lockSecretTheme,
  unlockSecretTheme,
} from "@/features/theme/secret-theme";
export const THEME_STORAGE_KEY = "tic-theme-id";
export const THEME_TRANSITION_ATTRIBUTE = "data-theme-transition";

export type ThemeApplyOptions = {
  animate?: boolean;
};

let activeTransitionToken = 0;

const hasDom = (): boolean =>
  typeof window !== "undefined" && typeof document !== "undefined";

const canUseViewTransition = (): boolean =>
  typeof document.startViewTransition === "function" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clearThemeTransition = (html: HTMLElement, token: number): void => {
  if (token !== activeTransitionToken) {
    return;
  }

  html.removeAttribute(THEME_TRANSITION_ATTRIBUTE);
};

export const readStoredThemeId = (): string | null => {
  if (!hasDom()) {
    return null;
  }

  return window.localStorage.getItem(THEME_STORAGE_KEY);
};

export const writeStoredThemeId = (themeId: string): void => {
  if (!hasDom()) {
    return;
  }

  window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
};

export const applyThemeToDom = (
  rawThemeId: unknown,
  options: ThemeApplyOptions = {},
): string => {
  const theme = getThemeById(rawThemeId);

  if (!hasDom()) {
    return theme.id;
  }

  const html = document.documentElement;
  const previousThemeId = html.dataset.themeId;

  // Colours come from the :root[data-theme-id] blocks in theme-tokens.css.
  const applyThemeId = (): void => {
    html.dataset.themeId = theme.id;
  };

  const shouldAnimate =
    options.animate !== false &&
    typeof previousThemeId === "string" &&
    previousThemeId !== theme.id &&
    canUseViewTransition();

  if (!shouldAnimate) {
    applyThemeId();
    return theme.id;
  }

  activeTransitionToken += 1;
  const token = activeTransitionToken;
  html.setAttribute(THEME_TRANSITION_ATTRIBUTE, theme.id);

  try {
    const transition = document.startViewTransition(applyThemeId);
    const finish = (): void => clearThemeTransition(html, token);
    void transition.finished.then(finish, finish);
  } catch {
    clearThemeTransition(html, token);
    applyThemeId();
  }

  return theme.id;
};

export const applyAndPersistTheme = (
  rawThemeId: unknown,
  options: ThemeApplyOptions = {},
): string => {
  const resolvedThemeId = applyThemeToDom(rawThemeId, options);
  writeStoredThemeId(resolvedThemeId);
  return resolvedThemeId;
};

export const bootstrapStoredTheme = (): string => {
  const registry = getThemeRegistry();
  const storedThemeId = readStoredThemeId();
  const resolvedThemeId = resolveThemeId(storedThemeId);

  if (!registry[resolvedThemeId]) {
    return applyAndPersistTheme(undefined);
  }

  return applyAndPersistTheme(resolvedThemeId);
};

// The account's unlock flag controls the picker entry; a secret theme saved
// without the flag (e.g. switched off by an admin) falls back to the default.
export const syncThemeFromServer = (
  rawThemeId: unknown,
  secretThemeUnlocked = false,
): string => {
  if (secretThemeUnlocked) {
    unlockSecretTheme();
  } else {
    lockSecretTheme();
  }

  const requestedTheme = getThemeById(rawThemeId);
  const allowedThemeId =
    requestedTheme.secret && !secretThemeUnlocked
      ? getDefaultThemeId()
      : rawThemeId;

  return applyAndPersistTheme(allowedThemeId);
};

// After auth, a guest's pending secret unlock wins over the account's old theme until it is saved.
export const syncThemeFromAccount = (
  rawThemeId: unknown,
  secretThemeUnlocked = false,
): string => {
  if (hasPendingSecretThemeSave()) {
    unlockSecretTheme();
    return applyAndPersistTheme(SECRET_THEME_ID);
  }

  return syncThemeFromServer(rawThemeId, secretThemeUnlocked);
};
