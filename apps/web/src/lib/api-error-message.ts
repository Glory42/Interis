import type { Locale } from "@interis/contracts";
import { translate, type TranslationKey } from "@/features/locale/i18n";
import { getActiveLocale } from "@/features/locale/locale-store";
import { isApiError, type ApiError } from "./api-client";

const KEY_BY_CODE: Record<string, TranslationKey> = {
  BAD_REQUEST: "common.apiErrors.badRequest",
  VALIDATION_ERROR: "common.apiErrors.validation",
  UNAUTHORIZED: "common.apiErrors.unauthorized",
  FORBIDDEN: "common.apiErrors.forbidden",
  PASSWORD_RESET_REQUIRED: "common.apiErrors.passwordResetRequired",
  NOT_FOUND: "common.apiErrors.notFound",
  CONFLICT: "common.apiErrors.conflict",
  PAYLOAD_TOO_LARGE: "common.apiErrors.payloadTooLarge",
  MALFORMED_BODY: "common.apiErrors.malformedBody",
  CORS_NOT_ALLOWED: "common.apiErrors.corsNotAllowed",
  TOO_MANY_REQUESTS: "common.apiErrors.tooManyRequests",
  SERVICE_UNAVAILABLE: "common.apiErrors.serviceUnavailable",
  INTERNAL_SERVER_ERROR: "common.apiErrors.serverError",
  TIMEOUT: "common.apiErrors.timeout",
  NETWORK_ERROR: "common.apiErrors.network",
};

const KEY_BY_STATUS: Record<number, TranslationKey> = {
  0: "common.apiErrors.network",
  400: "common.apiErrors.badRequest",
  401: "common.apiErrors.unauthorized",
  403: "common.apiErrors.forbidden",
  404: "common.apiErrors.notFound",
  408: "common.apiErrors.timeout",
  409: "common.apiErrors.conflict",
  413: "common.apiErrors.payloadTooLarge",
  422: "common.apiErrors.validation",
  429: "common.apiErrors.tooManyRequests",
  500: "common.apiErrors.serverError",
  503: "common.apiErrors.serviceUnavailable",
};

export const apiErrorTranslationKey = (
  error: ApiError,
): TranslationKey | null => {
  if (error.code && KEY_BY_CODE[error.code]) {
    return KEY_BY_CODE[error.code];
  }
  if (KEY_BY_STATUS[error.status]) {
    return KEY_BY_STATUS[error.status];
  }
  return null;
};

// English keeps the API's specific message; Turkish maps the machine code or
// status because server copy is English-only.
export const localizedApiErrorMessage = (
  error: unknown,
  locale: Locale = getActiveLocale(),
): string | null => {
  if (!isApiError(error)) {
    return null;
  }

  if (locale === "en") {
    return error.message;
  }

  const key = apiErrorTranslationKey(error) ?? "common.apiErrors.generic";
  return translate(key, undefined, locale);
};
