import { translate } from "@/features/locale/i18n";

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const USERNAME_PATTERN = /^[a-z0-9_]+$/;

export const RESERVED_USERNAMES = new Set<string>([
  "anonymous",
  "admin",
  "api",
  "auth",
  "cinema",
  "films",
  "login",
  "movies",
  "me",
  "profile",
  "public",
  "register",
  "settings",
]);

export const normalizeUsername = (username: string): string =>
  username.trim().toLowerCase();

export const validateUsernameInput = (rawUsername: string): string | null => {
  const username = normalizeUsername(rawUsername);

  if (
    username.length < USERNAME_MIN_LENGTH ||
    username.length > USERNAME_MAX_LENGTH
  ) {
    return translate("auth.register.validation.usernameLength", {
      min: USERNAME_MIN_LENGTH,
      max: USERNAME_MAX_LENGTH,
    });
  }

  if (!USERNAME_PATTERN.test(username)) {
    return translate("auth.register.validation.usernameChars");
  }

  if (RESERVED_USERNAMES.has(username)) {
    return translate("auth.register.validation.usernameReserved");
  }

  return null;
};
