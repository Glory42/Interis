import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { act, screen, waitFor, within } from "@testing-library/react";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { AppFooter } from "@/components/layout/AppFooter";
import { SettingsLayout } from "@/features/settings/components/SettingsLayout";
import { SettingsPreferencesSection } from "@/features/settings/components/sections/SettingsPreferencesSection";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { initializeLocaleRuntime, setActiveLocale } from "@/features/locale/locale-runtime";
import { getActiveLocale } from "@/features/locale/locale-store";
import { useLocaleAccountSync } from "@/features/locale/hooks/useLocaleAccountSync";
import { GlobalSearchDialogProvider } from "@/features/search/components/GlobalSearchDialogProvider";

const profile = (locale: "en" | "tr" | null) => ({
  id: "user_1",
  name: null,
  email: "me@example.com",
  username: "cinefan",
  bio: null,
  location: null,
  avatarUrl: null,
  favoriteGenres: [],
  themeId: "rose-pine",
  secretThemeUnlocked: false,
  locale,
  isAdmin: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  hasSecurityQuestion: true,
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
});

const AccountSyncProbe = () => {
  useLocaleAccountSync();
  return null;
};

describe("Turkish shell on a fresh Turkish browser", () => {
  it("detects tr-TR, sets <html lang=tr> and renders shell/auth copy in Turkish", async () => {
    const originalLanguage = Object.getOwnPropertyDescriptor(
      navigator,
      "language",
    );
    const originalLanguages = Object.getOwnPropertyDescriptor(
      navigator,
      "languages",
    );
    window.localStorage.clear();
    Object.defineProperty(navigator, "language", {
      configurable: true,
      value: "tr-TR",
    });
    Object.defineProperty(navigator, "languages", {
      configurable: true,
      value: ["tr-TR", "en-US"],
    });

    try {
      expect(initializeLocaleRuntime()).toBe("tr");
      expect(getActiveLocale()).toBe("tr");
      expect(document.documentElement.lang).toBe("tr");

      server.use(
        http.get("*/api/users/me", () =>
          HttpResponse.json({ error: "Unauthorized" }, { status: 401 }),
        ),
        http.get("*/api/movies/trending", () => HttpResponse.json([])),
        http.get("*/api/serials/trending", () => HttpResponse.json([])),
      );

      renderWithProviders(
        <GlobalSearchDialogProvider>
          <AppNavbar />
          <AuthShell>form</AuthShell>
          <AppFooter />
        </GlobalSearchDialogProvider>,
        { routePath: "/login" },
      );

      expect(
        await screen.findByText("Interis · Makara 01 · Giriş yap"),
      ).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Akış" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Filmler" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Diziler" })).toBeInTheDocument();
      expect(await screen.findByRole("link", { name: "GİRİŞ" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "KAYIT OL" })).toBeInTheDocument();
      expect(
        screen.getByRole("navigation", { name: "Hesap adımları" }),
      ).toBeInTheDocument();
      expect(document.documentElement.lang).toBe("tr");
      const footer = screen.getByRole("contentinfo");
      expect(within(footer).getByText("Kaydedildi, filtrelenmedi")).toBeInTheDocument();
      const preferencesTrigger = screen.getAllByRole("button", { name: "Tercihler" });
      expect(preferencesTrigger).toHaveLength(1);
      expect(preferencesTrigger[0]).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("button", { name: "Dil" })).not.toBeInTheDocument();
    } finally {
      if (originalLanguage) {
        Object.defineProperty(navigator, "language", originalLanguage);
      }
      if (originalLanguages) {
        Object.defineProperty(navigator, "languages", originalLanguages);
      }
    }
  });
});

describe("Turkish settings UI", () => {
  it("renders the settings tabs and language section in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(authKeys.me, profile("tr"));

    renderWithProviders(
      <SettingsLayout>
        <SettingsPreferencesSection />
      </SettingsLayout>,
      { routePath: "/settings/preferences", queryClient },
    );

    expect(
      await screen.findByRole("heading", { name: "Hesap Ayarları" }),
    ).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Ayar bölümleri" });
    expect(within(nav).getByRole("link", { name: "Tercihler" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      await screen.findByRole("heading", { level: 2, name: "Tercihler" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Görünümünü ve dilini seç — değişiklikler anında uygulanır."),
    ).toBeInTheDocument();
    const languageRegion = screen.getByRole("region", { name: "Dil" });
    expect(
      within(languageRegion).getByRole("button", { name: /Türkçe/ }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(languageRegion).getByRole("button", { name: /English/ }),
    ).toHaveAttribute("aria-pressed", "false");
  });
});

describe("locale account sync", () => {
  it("applies a profile locale over the stored preference", async () => {
    setActiveLocale("en", { persist: true });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(authKeys.me, profile("tr"));

    renderWithProviders(<AccountSyncProbe />, { queryClient });

    await waitFor(() => {
      expect(getActiveLocale()).toBe("tr");
      expect(document.documentElement.lang).toBe("tr");
    });
    expect(window.localStorage.getItem("interis:locale")).toBe("tr");

    // Signing out leaves the browser preference in place.
    act(() => {
      queryClient.setQueryData(authKeys.me, null);
    });
    expect(window.localStorage.getItem("interis:locale")).toBe("tr");
    expect(getActiveLocale()).toBe("tr");
  });

  it("syncs an explicit stored preference into a null profile locale once", async () => {
    window.localStorage.setItem("interis:locale", "tr");
    expect(initializeLocaleRuntime()).toBe("tr");
    let putCount = 0;
    server.use(
      http.put("*/api/users/me/locale", async ({ request }) => {
        putCount += 1;
        const body = (await request.json()) as { locale: string };
        return HttpResponse.json({ locale: body.locale });
      }),
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(authKeys.me, profile(null));

    renderWithProviders(<AccountSyncProbe />, { queryClient });

    await waitFor(() => expect(putCount).toBe(1));
    await waitFor(() =>
      expect(
        queryClient.getQueryData<{ locale?: string | null }>(authKeys.me)?.locale,
      ).toBe("tr"),
    );
    await act(async () => {
      await Promise.resolve();
    });
    expect(putCount).toBe(1);
    expect(getActiveLocale()).toBe("tr");
  });

  it("does not call the locale endpoint when no stored preference exists", async () => {
    window.localStorage.clear();
    initializeLocaleRuntime();
    let putCount = 0;
    server.use(
      http.put("*/api/users/me/locale", () => {
        putCount += 1;
        return HttpResponse.json({ locale: "en" });
      }),
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(authKeys.me, profile(null));

    renderWithProviders(<AccountSyncProbe />, { queryClient });

    await act(async () => {
      await Promise.resolve();
    });
    expect(putCount).toBe(0);
  });
});
