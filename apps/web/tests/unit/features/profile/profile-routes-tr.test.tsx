import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { Route as ProfileRoute } from "@/routes/profile/$username/route";
import { Route as ProfileListRoute } from "@/routes/profile/$username/lists/$listId/index";

type MetaEntry = Record<string, string>;
type HeadFn = (args: Record<string, unknown>) => { meta?: MetaEntry[] } | undefined;
type RouteLike = { options: { head?: unknown; errorComponent?: unknown } };

const headMeta = (route: RouteLike, args: Record<string, unknown> = {}): MetaEntry[] => {
  const head = route.options.head as HeadFn | undefined;
  return head?.(args)?.meta ?? [];
};

const metaTitle = (route: RouteLike, args: Record<string, unknown> = {}) =>
  headMeta(route, args).find((entry) => typeof entry.title === "string")?.title;
const metaDescription = (route: RouteLike, args: Record<string, unknown> = {}) =>
  headMeta(route, args).find((entry) => entry.name === "description")?.content;

describe("profile route heads in Turkish", () => {
  it("localizes the fallback profile description and keeps a bio untouched", () => {
    setActiveLocale("tr", { persist: false });
    const loaderData = { username: "ayse", displayUsername: "Ayşe", bio: null };
    expect(metaTitle(ProfileRoute, { loaderData })).toBe("Ayşe (@ayse) — Interis");
    expect(metaDescription(ProfileRoute, { loaderData })).toBe(
      "Ayşe adlı kişinin Interis'teki film ve dizi günlüğü.",
    );

    const withBio = { username: "ayse", displayUsername: "Ayşe", bio: "Sinema ve kahve." };
    expect(metaDescription(ProfileRoute, { loaderData: withBio })).toBe("Sinema ve kahve.");
  });

  it("localizes list share fallbacks and keeps user descriptions untouched", () => {
    setActiveLocale("tr", { persist: false });
    const base = {
      params: { username: "ayse" },
      loaderData: {
        id: "l1",
        title: "Kış filmleri",
        description: null,
        itemCount: 2,
        ownerUsername: "ayse",
        updatedAt: "2026-11-01T10:00:00.000Z",
      },
    };
    expect(metaTitle(ProfileListRoute, base)).toBe("Kış filmleri · ayse listesi — Interis");
    expect(metaDescription(ProfileListRoute, base)).toBe(
      "ayse tarafından Interis'te seçilen 2 başlık.",
    );

    const described = {
      ...base,
      loaderData: { ...base.loaderData, description: "Yılbaşı izlemelikleri." },
    };
    expect(metaDescription(ProfileListRoute, described)).toBe("Yılbaşı izlemelikleri.");
  });

  it("keeps the English fallback identical", () => {
    setActiveLocale("en", { persist: false });
    const loaderData = { username: "ayse", displayUsername: "Ayşe", bio: null };
    expect(metaDescription(ProfileRoute, { loaderData })).toBe(
      "Ayşe's movie and TV journal on Interis.",
    );
  });
});

describe("profile route error title in Turkish", () => {
  it("renders the localized profile error boundary", async () => {
    setActiveLocale("tr", { persist: false });
    const ErrorComponent = ProfileRoute.options.errorComponent as ComponentType<{
      error: Error;
      reset: () => void;
    }>;
    renderWithProviders(<ErrorComponent error={new Error("boom")} reset={vi.fn()} />);
    expect(await screen.findByRole("heading", { name: "Profil kullanılamıyor" })).toBeInTheDocument();
    cleanup();
  });
});
