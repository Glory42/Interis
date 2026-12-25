import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  LOCALE_STORAGE_KEY,
  isSupportedLocale,
  readStoredLocale,
  writeStoredLocale,
} from "@/features/locale/locale-storage";
import {
  resolveBootLocale,
  resolveLanguageTags,
} from "@/features/locale/locale-resolution";
import { initializeLocaleRuntime } from "@/features/locale/locale-runtime";
import { getActiveLocale } from "@/features/locale/locale-store";

const indexHtml = readFileSync(
  resolve(__dirname, "../../../../index.html"),
  "utf8",
);

const localeInlineScript = (): string => {
  const markerIndex = indexHtml.indexOf("interis:locale");
  expect(markerIndex).toBeGreaterThan(-1);
  const scriptStart = indexHtml.lastIndexOf("<script", markerIndex);
  expect(scriptStart).toBeGreaterThan(-1);
  const contentStart = indexHtml.indexOf(">", scriptStart) + 1;
  const scriptEnd = indexHtml.indexOf("</script", contentStart);
  expect(contentStart).toBeGreaterThan(0);
  expect(scriptEnd).toBeGreaterThan(contentStart);
  const script = indexHtml.slice(contentStart, scriptEnd);
  expect(script).toContain("interis:locale");
  return script;
};

describe("locale resolution", () => {
  it("maps Turkish browser tags to tr and other or unsupported tags to en", () => {
    expect(resolveLanguageTags(["tr-TR"])).toBe("tr");
    expect(resolveLanguageTags(["tr"])).toBe("tr");
    expect(resolveLanguageTags(["TR_tr"])).toBe("tr");
    expect(resolveLanguageTags(["en-US"])).toBe("en");
    expect(resolveLanguageTags(["de-DE"])).toBe("en");
    expect(resolveLanguageTags([])).toBe("en");
  });

  it("skips unsupported languages and keeps the first supported preference", () => {
    expect(resolveLanguageTags(["de-DE", "tr-TR"])).toBe("tr");
    expect(resolveLanguageTags(["fr-FR", "en-US", "tr-TR"])).toBe("en");
  });

  it("prefers an explicit stored locale over browser languages", () => {
    expect(
      resolveBootLocale({
        stored: "tr",
        languages: ["en-US"],
        language: "en-US",
      }),
    ).toBe("tr");
    expect(
      resolveBootLocale({
        stored: null,
        languages: ["en-US"],
        language: "en-US",
      }),
    ).toBe("en");
  });

  it("validates the storage key safely", () => {
    expect(LOCALE_STORAGE_KEY).toBe("interis:locale");
    expect(isSupportedLocale("tr")).toBe(true);
    expect(isSupportedLocale("de")).toBe(false);

    writeStoredLocale("tr");
    expect(window.localStorage.getItem("interis:locale")).toBe("tr");
    expect(readStoredLocale()).toBe("tr");

    window.localStorage.setItem("interis:locale", "de");
    expect(readStoredLocale()).toBeNull();

    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage disabled");
    });
    expect(readStoredLocale()).toBeNull();
    getItem.mockRestore();

    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("storage full");
    });
    expect(() => writeStoredLocale("tr")).not.toThrow();
    setItem.mockRestore();
  });

  it("boots from the browser language when no preference is stored", () => {
    window.localStorage.clear();
    const originalLanguage = Object.getOwnPropertyDescriptor(
      navigator,
      "language",
    );
    const originalLanguages = Object.getOwnPropertyDescriptor(
      navigator,
      "languages",
    );
    Object.defineProperty(navigator, "language", {
      configurable: true,
      value: "tr-TR",
    });
    Object.defineProperty(navigator, "languages", {
      configurable: true,
      value: ["tr-TR", "en-US"],
    });

    expect(initializeLocaleRuntime()).toBe("tr");
    expect(getActiveLocale()).toBe("tr");
    expect(document.documentElement.lang).toBe("tr");

    if (originalLanguage) {
      Object.defineProperty(navigator, "language", originalLanguage);
    }
    if (originalLanguages) {
      Object.defineProperty(navigator, "languages", originalLanguages);
    }
  });

  it("runs the inline head script to set <html lang> before React paints", () => {
    expect(indexHtml).toMatch(/<html\s+lang="en"/);
    const script = localeInlineScript();

    const run = (
      stored: string | null,
      languages: string[],
      language = languages[0] ?? "en-US",
    ): string => {
      const documentStub = { documentElement: { lang: "" } };
      const windowStub = {
        localStorage: { getItem: () => stored },
      };
      const navigatorStub = { languages, language };
      new Function(
        "window",
        "document",
        "navigator",
        script,
      )(windowStub, documentStub, navigatorStub);
      return documentStub.documentElement.lang;
    };

    expect(run("tr", ["en-US"])).toBe("tr");
    expect(run(null, ["tr-TR", "en-US"])).toBe("tr");
    expect(run("en", ["tr-TR"])).toBe("en");
    expect(run(null, ["de-DE"])).toBe("en");
    expect(run("not-a-locale", ["tr"])).toBe("tr");
    expect(run("constructor", ["tr-TR"])).toBe("tr");
    expect(run(null, ["constructor"])).toBe("en");
  });
});
