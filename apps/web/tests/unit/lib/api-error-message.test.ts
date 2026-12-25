import { afterEach, describe, expect, it } from "vitest";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { ApiError } from "@/lib/api-client";
import { localizedApiErrorMessage } from "@/lib/api-error-message";

afterEach(() => {
  setActiveLocale("en", { persist: false });
});

describe("localized API error messages", () => {
  it("keeps the API message in English", () => {
    const error = new ApiError(
      503,
      "Custom English detail",
      { error: { message: "Custom English detail", code: "SERVICE_UNAVAILABLE" } },
      "SERVICE_UNAVAILABLE",
    );
    expect(localizedApiErrorMessage(error, "en")).toBe("Custom English detail");
  });

  it("maps network and timeout errors to Turkish", () => {
    const network = new ApiError(0, "Unable to reach API server.", null, "NETWORK_ERROR");
    const timeout = new ApiError(408, "Request timed out.", null, "TIMEOUT");
    expect(localizedApiErrorMessage(network, "tr")).toBe(
      "Sunucuya ulaşılamıyor. Bağlantını kontrol edip tekrar dene.",
    );
    expect(localizedApiErrorMessage(timeout, "tr")).toBe(
      "İstek zaman aşımına uğradı. Lütfen tekrar dene.",
    );
  });

  it("maps error envelope codes and statuses to Turkish", () => {
    const rateLimited = new ApiError(
      429,
      "Too many requests",
      { error: { message: "Too many requests", code: "TOO_MANY_REQUESTS" } },
      "TOO_MANY_REQUESTS",
    );
    const forbidden = new ApiError(403, "Forbidden", null, "FORBIDDEN");
    const validation = new ApiError(400, "Validation failed", null, "VALIDATION_ERROR");
    const unknown = new ApiError(418, "Teapot", null, null);

    expect(localizedApiErrorMessage(rateLimited, "tr")).toBe(
      "Çok fazla istek gönderildi. Biraz bekleyip tekrar dene.",
    );
    expect(localizedApiErrorMessage(forbidden, "tr")).toBe(
      "Bunun için iznin yok.",
    );
    expect(localizedApiErrorMessage(validation, "tr")).toBe(
      "Lütfen işaretli alanları kontrol edip tekrar dene.",
    );
    expect(localizedApiErrorMessage(unknown, "tr")).toBe(
      "Bir şeyler ters gitti. Lütfen tekrar dene.",
    );
    expect(localizedApiErrorMessage(new Error("not api"), "tr")).toBeNull();
  });
});
