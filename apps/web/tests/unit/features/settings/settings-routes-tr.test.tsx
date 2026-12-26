import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { Route as SettingsRoute } from "@/routes/settings/route";
import { Route as SettingsProfileRoute } from "@/routes/settings/profile";
import { Route as SettingsThemeRoute } from "@/routes/settings/theme";
import { Route as SettingsLanguageRoute } from "@/routes/settings/language";
import { Route as SettingsAuthRoute } from "@/routes/settings/auth";
import { Route as SettingsBlockedRoute } from "@/routes/settings/blocked";
import { Route as SettingsDataRoute } from "@/routes/settings/data";
import { Route as SettingsNotificationsRoute } from "@/routes/settings/notifications";
import { Route as SettingsDeleteAccountRoute } from "@/routes/settings/delete-account";
import { Route as SetupSecurityQuestionRoute } from "@/routes/setup-security-question";

type MetaEntry = Record<string, string>;
type HeadFn = (args: Record<string, unknown>) => { meta?: MetaEntry[] } | undefined;
type RouteLike = { options: { head?: unknown; errorComponent?: unknown } };

const headMeta = (route: RouteLike): MetaEntry[] => {
  const head = route.options.head as HeadFn | undefined;
  return head?.({})?.meta ?? [];
};

const metaTitle = (route: RouteLike) =>
  headMeta(route).find((entry) => typeof entry.title === "string")?.title;

const metaDescription = (route: RouteLike) =>
  headMeta(route).find((entry) => entry.name === "description")?.content;

const renderError = (route: RouteLike) => {
  const Component = route.options.errorComponent as ComponentType<{
    error: Error;
    reset: () => void;
  }>;
  renderWithProviders(<Component error={new Error("boom")} reset={vi.fn()} />);
};

describe("localized settings and security-question route heads", () => {
  it("localizes settings route titles and descriptions in Turkish", () => {
    setActiveLocale("tr", { persist: false });

    expect(metaTitle(SettingsRoute)).toBe("Ayarlar · Interis");
    expect(metaDescription(SettingsRoute)).toContain("Profilini, temayı, dili");
    expect(metaTitle(SettingsProfileRoute)).toBe("Profil ayarları · Interis");
    expect(metaTitle(SettingsThemeRoute)).toBe("Tema ayarları · Interis");
    expect(metaTitle(SettingsLanguageRoute)).toBe("Dil ayarları · Interis");
    expect(metaTitle(SettingsAuthRoute)).toBe("Hesap ve güvenlik · Interis");
    expect(metaTitle(SettingsBlockedRoute)).toBe("Engellenenler ve sessize alınanlar · Interis");
    expect(metaTitle(SettingsDataRoute)).toBe("Verilerin · Interis");
    expect(metaTitle(SettingsNotificationsRoute)).toBe("Bildirimler · Interis");
    expect(metaTitle(SettingsDeleteAccountRoute)).toBe("Hesabı sil · Interis");
    expect(metaDescription(SettingsProfileRoute)).toContain("ilk 4 favorini");
  });

  it("localizes the security-question route head and fallback copy", () => {
    setActiveLocale("tr", { persist: false });

    expect(metaTitle(SetupSecurityQuestionRoute)).toBe("Güvenlik sorusu · Interis");
    expect(metaDescription(SetupSecurityQuestionRoute)).toContain("kurtarma sorusu");
  });
});

describe("localized settings and security-question route error boundaries", () => {
  it("renders Turkish and English error titles for the routes", async () => {
    setActiveLocale("tr", { persist: false });
    renderError(SettingsRoute);
    expect(await screen.findByRole("heading", { name: "Ayarlar kullanılamıyor" })).toBeInTheDocument();
    cleanup();

    renderError(SettingsProfileRoute);
    expect(await screen.findByRole("heading", { name: "Ayarlar kullanılamıyor" })).toBeInTheDocument();
    cleanup();

    renderError(SetupSecurityQuestionRoute);
    expect(
      await screen.findByRole("heading", { name: "Güvenlik sorusu kurulumu kullanılamıyor" }),
    ).toBeInTheDocument();
    cleanup();

    setActiveLocale("en", { persist: false });
    renderError(SettingsRoute);
    expect(await screen.findByRole("heading", { name: "Settings unavailable" })).toBeInTheDocument();
    cleanup();

    renderError(SetupSecurityQuestionRoute);
    expect(
      await screen.findByRole("heading", { name: "Security question setup unavailable" }),
    ).toBeInTheDocument();
  });
});
