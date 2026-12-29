import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { Route as MoviesIndexRoute } from "@/routes/movies/index";
import { Route as MovieDetailRoute } from "@/routes/movies/$tmdbId";
import { Route as SerialsIndexRoute } from "@/routes/serials/index";
import { Route as SerialDetailRoute } from "@/routes/serials/$tmdbId";
import { Route as SeasonRoute } from "@/routes/serials/$tmdbId_.season.$seasonNumber";
import { Route as UpNextRoute } from "@/routes/serials/up-next";
import { Route as ActorRoute } from "@/routes/actor/$slug";
import { Route as DirectorRoute } from "@/routes/director/$slug";
import { Route as WelcomeRoute } from "@/routes/welcome";
import { Route as RecapRoute } from "@/routes/recap/$username/$year";
import { Route as ProfileYearRoute } from "@/routes/profile/$username/year/$year";

type MetaEntry = Record<string, string>;
type HeadFn = (args: Record<string, unknown>) => { meta?: MetaEntry[] } | undefined;
type RouteLike = { options: { head?: unknown; errorComponent?: unknown } };

const headMeta = (
  route: RouteLike,
  args: Record<string, unknown> = {},
): MetaEntry[] => {
  const head = route.options.head as HeadFn | undefined;
  return head?.(args)?.meta ?? [];
};

const metaTitle = (route: RouteLike, args: Record<string, unknown> = {}) =>
  headMeta(route, args).find((entry) => typeof entry.title === "string")?.title;

const metaDescription = (route: RouteLike, args: Record<string, unknown> = {}) =>
  headMeta(route, args).find((entry) => entry.name === "description")?.content;

const errorTitle = (route: RouteLike, locale: "en" | "tr") => {
  setActiveLocale(locale, { persist: false });
  const Component = route.options.errorComponent as ComponentType<{
    error: Error;
    reset: () => void;
  }>;
  renderWithProviders(
    <Component error={new Error("boom")} reset={vi.fn()} />,
  );
};

const RECAP = {
  year: 2025,
  isPartialYear: false,
  depth: "full",
  user: { username: "ana", displayName: "Ana" },
  totals: { films: 1, series: 2, hoursWatched: 30 },
  topDirectors: [],
  topGenres: [{ genre: "Drama" }],
};

describe("localized route heads", () => {
  it("localizes archive, up-next and welcome heads", () => {
    setActiveLocale("tr", { persist: false });
    expect(metaTitle(MoviesIndexRoute)).toBe("Filmler · Interis");
    expect(metaDescription(MoviesIndexRoute)).toContain("film arşivine");
    expect(metaTitle(SerialsIndexRoute)).toBe("Diziler · Interis");
    expect(metaTitle(UpNextRoute)).toBe("Sıradakiler · Interis");
    expect(metaTitle(WelcomeRoute)).toBe("Hoş geldin · Interis");
  });

  it("localizes media, season, person and recap head share meta", () => {
    setActiveLocale("tr", { persist: false });
    expect(
      metaTitle(MovieDetailRoute, {
        loaderData: {
          movie: { tmdbId: 550, title: "Heat", releaseYear: 1995, overview: null },
        },
      }),
    ).toBe("Heat (1995) — Interis");
    expect(
      metaDescription(MovieDetailRoute, {
        loaderData: {
          movie: { tmdbId: 550, title: "Heat", releaseYear: 1995, overview: null },
        },
      }),
    ).toBe("Interis'te Heat.");

    expect(
      metaTitle(SerialDetailRoute, {
        loaderData: {
          series: {
            tmdbId: 1399,
            title: "Severance",
            firstAirYear: 2022,
            overview: null,
          },
        },
      }),
    ).toBe("Severance (2022) — Interis");
    expect(
      metaTitle(SeasonRoute, {
        params: { tmdbId: "1399", seasonNumber: "2" },
        loaderData: {
          series: {
            tmdbId: 1399,
            title: "Severance",
            firstAirYear: 2022,
            overview: null,
          },
        },
      }),
    ).toBe("Severance · Sezon 2 — Interis");

    expect(
      metaDescription(ActorRoute, {
        loaderData: { person: { name: "Greta Gerwig", profilePath: null } },
      }),
    ).toBe("Interis'te Greta Gerwig oyunculuğundaki filmler ve diziler.");
    expect(
      metaDescription(DirectorRoute, {
        loaderData: { person: { name: "Greta Gerwig", profilePath: null } },
      }),
    ).toBe("Interis'te Greta Gerwig yönetmenliğindeki filmler ve diziler.");

    expect(
      metaTitle(RecapRoute, { params: { year: "2025" }, loaderData: RECAP }),
    ).toBe("Ana · 2025 Interis Wrap — Interis");
    expect(
      metaDescription(RecapRoute, { params: { year: "2025" }, loaderData: RECAP }),
    ).toBe("Interis'te 1 film, 2 dizi ve 30 saat. En çok izlenen tür: Drama.");
    expect(
      metaTitle(ProfileYearRoute, { params: { year: "2025" }, loaderData: RECAP }),
    ).toBe("Ana · 2025 Interis Wrap — Interis");
  });
});

describe("localized route error boundaries", () => {
  it("renders localized error titles for every changed route", async () => {
    const routes = [
      { route: MoviesIndexRoute, tr: "Film arşivi kullanılamıyor", en: "Movie archive unavailable" },
      { route: MovieDetailRoute, tr: "Film ayrıntısı kullanılamıyor", en: "Movie detail unavailable" },
      { route: SerialsIndexRoute, tr: "Dizi arşivi kullanılamıyor", en: "Serial archive unavailable" },
      { route: SerialDetailRoute, tr: "Dizi ayrıntısı kullanılamıyor", en: "Serial detail unavailable" },
      { route: SeasonRoute, tr: "Sezon kullanılamıyor", en: "Season unavailable" },
      { route: UpNextRoute, tr: "Sıradakiler kullanılamıyor", en: "Up next unavailable" },
      { route: ActorRoute, tr: "Oyuncu profili kullanılamıyor", en: "Actor profile unavailable" },
      { route: DirectorRoute, tr: "Yönetmen profili kullanılamıyor", en: "Director profile unavailable" },
      { route: WelcomeRoute, tr: "Kurulum yüklenemedi", en: "Could not load onboarding" },
      { route: RecapRoute, tr: "Interis Wrap hikâyesi kullanılamıyor", en: "Interis Wrap story unavailable" },
      { route: ProfileYearRoute, tr: "Interis Wrap kullanılamıyor", en: "Interis Wrap unavailable" },
    ];

    for (const { route, tr, en } of routes) {
      errorTitle(route, "tr");
      expect(
        await screen.findByRole("heading", { name: tr }),
      ).toBeInTheDocument();
      cleanup();

      errorTitle(route, "en");
      expect(
        await screen.findByRole("heading", { name: en }),
      ).toBeInTheDocument();
      cleanup();
    }

    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });
});
