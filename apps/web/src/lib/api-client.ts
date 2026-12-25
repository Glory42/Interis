import { getActiveLocale } from "@/features/locale/locale-store";

type ApiRequestOptions<TBody> = Omit<RequestInit, "body"> & {
  body?: TBody;
  timeoutMs?: number;
};

// Shared shape for read-only query functions that accept an AbortSignal
// (from React Query's queryFn context) - one definition every feature's
// api.ts imports instead of redefining.
export type QueryRequestOptions = {
  signal?: AbortSignal;
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

// Appends exactly one locale param to /api requests while preserving the
// caller's existing query string (and any hash fragment).
export const appendLocaleQueryParam = (path: string): string => {
  if (!path.startsWith("/api/")) {
    return path;
  }

  const hashIndex = path.indexOf("#");
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const queryIndex = withoutHash.indexOf("?");
  const basePath =
    queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "";
  const params = new URLSearchParams(query);
  params.delete("locale");
  params.set("locale", getActiveLocale());

  return `${basePath}?${params.toString()}${hash}`;
};

const extractErrorCode = (payload: unknown): string | null => {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const candidate = payload as {
    error?: unknown;
    code?: unknown;
  };
  if (candidate.error && typeof candidate.error === "object") {
    const nestedCode = (candidate.error as { code?: unknown }).code;
    if (typeof nestedCode === "string" && nestedCode.trim().length > 0) {
      return nestedCode;
    }
  }
  if (typeof candidate.code === "string" && candidate.code.trim().length > 0) {
    return candidate.code;
  }

  return null;
};

const extractErrorMessage = (
  payload: unknown,
  fallback: string,
): string => {
  if (typeof payload === "string" && payload.trim().length > 0) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    const candidate = payload as { error?: unknown; message?: unknown };
    if (typeof candidate.error === "string" && candidate.error.trim().length > 0) {
      return candidate.error;
    }

    // Unified backend error shape: { error: { message, code, details } }.
    if (candidate.error && typeof candidate.error === "object") {
      const nestedMessage = (candidate.error as { message?: unknown }).message;
      if (typeof nestedMessage === "string" && nestedMessage.trim().length > 0) {
        return nestedMessage;
      }
    }

    if (
      typeof candidate.message === "string" &&
      candidate.message.trim().length > 0
    ) {
      return candidate.message;
    }
  }

  return fallback;
};

const parseResponsePayload = async (response: Response): Promise<unknown> => {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  if (contentType.includes("text/")) {
    return response.text();
  }

  return null;
};

export class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;
  readonly code: string | null;

  constructor(
    status: number,
    message: string,
    payload: unknown,
    code: string | null = null,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
    this.code = code;
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError;

export const apiRequest = async <TResponse, TBody = undefined>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<TResponse> => {
  const {
    body,
    headers: customHeaders,
    signal: externalSignal,
    timeoutMs = 10_000,
    ...restOptions
  } = options;
  const headers = new Headers(customHeaders);

  const isJsonBody =
    body !== undefined && body !== null && !(body instanceof FormData);

  if (isJsonBody && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const requestBody = isJsonBody
    ? JSON.stringify(body)
    : (body as BodyInit | null | undefined);

  const abortController = new AbortController();
  let didTimeout = false;

  const handleExternalAbort = (): void => {
    abortController.abort(
      externalSignal?.reason instanceof Error
        ? externalSignal.reason
        : undefined,
    );
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      handleExternalAbort();
    } else {
      externalSignal.addEventListener("abort", handleExternalAbort, {
        once: true,
      });
    }
  }

  const timeoutId = setTimeout(() => {
    didTimeout = true;
    abortController.abort();
  }, timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${appendLocaleQueryParam(path)}`, {
      credentials: "include",
      ...restOptions,
      headers,
      body: requestBody,
      signal: abortController.signal,
    });
  } catch (error) {
    if (didTimeout) {
      throw new ApiError(
        408,
        "Request timed out. Please try again.",
        null,
        "TIMEOUT",
      );
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      0,
      "Unable to reach API server.",
      null,
      "NETWORK_ERROR",
    );
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", handleExternalAbort);
  }

  const payload = await parseResponsePayload(response);

  if (!response.ok) {
    const fallbackMessage =
      response.statusText || `Request failed with ${response.status}`;
    throw new ApiError(
      response.status,
      extractErrorMessage(payload, fallbackMessage),
      payload,
      extractErrorCode(payload),
    );
  }

  return payload as TResponse;
};
