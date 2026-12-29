import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, renderHook } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_THEME_ID,
  themeCardPalette,
  wrapCardPaletteForPersona,
} from "@interis/theme";
import { useWrapShareThemes } from "@/features/interis-wrap/hooks/useWrapShareThemes";
import { i18n } from "@/features/locale/i18n";
import {
  SECRET_THEME_ID,
  lockSecretTheme,
  unlockSecretTheme,
} from "@/features/theme/secret-theme";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
);

beforeAll(() => {
  const source = readFileSync(
    resolve(__dirname, "../../../../../public/theme-registry.js"),
    "utf8",
  );
  new Function("window", source)(window);
});

beforeEach(() => {
  document.documentElement.dataset.themeId = DEFAULT_THEME_ID;
});

afterEach(() => {
  cleanup();
  lockSecretTheme();
  window.localStorage.clear();
  document.documentElement.removeAttribute("data-theme-id");
});

describe("useWrapShareThemes", () => {
  it("defaults to the active theme and uses the persona palette for Wrap", () => {
    document.documentElement.dataset.themeId = "nitrate";
    const { result } = renderHook(() => useWrapShareThemes("explorer"), { wrapper });

    const palette = wrapCardPaletteForPersona("explorer");
    expect(result.current.defaultImageThemeId).toBe("nitrate");
    expect(result.current.imageThemes[0]).toMatchObject({
      id: "wrap",
      swatches: [palette.bg, palette.fg, palette.accent],
    });
    expect(result.current.imageThemes.map((theme) => theme.id)).toEqual(
      expect.arrayContaining(["wrap", "rose-pine", "null-log", "nitrate", "this-is-cinema"]),
    );
    expect(result.current.imageThemes.map((theme) => theme.id)).not.toContain(SECRET_THEME_ID);
  });

  it("lists red-room once unlocked and falls back to Wrap for unknown active themes", () => {
    unlockSecretTheme();
    document.documentElement.dataset.themeId = "not-a-theme";
    const { result } = renderHook(() => useWrapShareThemes(), { wrapper });

    expect(result.current.imageThemes.map((theme) => theme.id)).toContain(SECRET_THEME_ID);
    const redRoom = themeCardPalette(SECRET_THEME_ID);
    expect(
      result.current.imageThemes.find((theme) => theme.id === SECRET_THEME_ID)?.swatches,
    ).toEqual([redRoom.bg, redRoom.fg, redRoom.accent]);
    expect(result.current.defaultImageThemeId).toBe("wrap");
  });
});
