import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { PersonDetailPage } from "@/features/people/components/PersonDetailPage";
import { PersonHero } from "@/features/people/components/person-detail/PersonHero";
import { PersonKnownFor } from "@/features/people/components/person-detail/PersonKnownFor";
import type { PersonDetailResponse } from "@/features/people/api";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const credit = (tmdbId: number, title: string, year: number, backdropPath: string | null = null) => ({
  mediaType: "movie" as const,
  tmdbId,
  title,
  originalTitle: null,
  posterPath: null,
  backdropPath,
  releaseDate: `${year}-01-01`,
  releaseYear: year,
  character: null,
  jobs: ["Director"],
  department: "Directing",
  episodeCount: null,
  voteAverage: 7.5,
  voteCount: 1000,
  translationFallback: false,
});

const detail = (overrides: Partial<PersonDetailResponse["person"]> = {}): PersonDetailResponse => ({
  person: {
    tmdbPersonId: 1,
    slug: "takashi-yamazaki",
    name: "Takashi Yamazaki",
    knownForDepartment: "Directing",
    profilePath: null,
    biography: "Japanese filmmaker and visual effects supervisor.",
    biographySource: "Description above from the Wikipedia article, licensed under CC-BY-SA.",
    birthday: "1964-06-12",
    deathday: "2020-03-04",
    placeOfBirth: "Matsumoto, Nagano, Japan",
    popularity: 4.2,
    homepage: "https://www.godzilla.jp/films",
    alsoKnownAs: [],
    roleHints: ["director"],
    translationFallback: false,
    externalIds: { imdbId: "nm0945724", facebookId: null, instagramId: null, twitterId: null, wikidataId: null, tiktokId: null, youtubeId: null },
    images: { profiles: [] },
    canonicalRoute: { requestedRole: "director", requestedPath: "", actorPath: "", directorPath: "", isCanonicalSlug: true },
    ...overrides,
  },
  knownFor: [credit(11, "Godzilla Minus One", 2023, "/backdrop.jpg"), credit(12, "Parasyte: Part 1", 2014)],
  credits: {
    counts: { combined: { cast: 2, crew: 51 }, movies: { cast: 2, crew: 45 }, tv: { cast: 0, crew: 6 } },
    jobCounts: [
      { job: "Director", count: 25 },
      { job: "Screenplay", count: 17 },
      { job: "VFX Supervisor", count: 9 },
      { job: "Thanks", count: 20 },
      { job: "Writer", count: 7 },
    ],
  },
});

describe("PersonHero in Turkish", () => {
  it("localizes the slate, dates, stats, labels and biography toggle", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    renderWithProviders(<PersonHero role="director" detail={detail()} now={new Date(2026, 10, 7)} />);

    expect(await screen.findByText("Interis · Kişi · Yönetmen")).toBeInTheDocument();
    expect(
      screen.getByText("D. 12 Haz 1964 · Ö. 4 Mar 2020 · Matsumoto, Nagano, Japan"),
    ).toBeInTheDocument();
    expect(screen.getByText("Kare · Godzilla Minus One · 2023")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Takashi Yamazaki" })).toBeInTheDocument();
    expect(screen.getByText("Director · Screenplay · VFX Supervisor")).toBeInTheDocument();
    expect(screen.getByText("Yaş").closest("div")).toHaveTextContent("55");
    expect(screen.getByText("Doğum")).toBeInTheDocument();
    expect(screen.getByText("Ölüm")).toBeInTheDocument();
    expect(screen.getByText("25")).toBeInTheDocument();
    expect(screen.getByText("yönetti")).toBeInTheDocument();
    expect(screen.getByText("senaryo yazdı")).toBeInTheDocument();
    expect(screen.getByText("Ana sayfa")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /godzilla\.jp/ })).toHaveAttribute(
      "href",
      "https://www.godzilla.jp/films",
    );

    await user.click(screen.getByRole("button", { name: "daha fazla" }));
    expect(screen.getByRole("button", { name: "daha az" })).toBeInTheDocument();
  });
});

describe("PersonKnownFor in Turkish", () => {
  it("localizes the section title and label", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<PersonKnownFor credits={detail().knownFor} />);

    expect(
      await screen.findByText("Bilinen yapımlar · TMDB'de en çok oylananlar"),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Bilinen yapımlar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Godzilla Minus One/ })).toHaveAttribute("href", "/movies/11");
  });
});

const person = {
  tmdbPersonId: 525,
  slug: "christopher-nolan",
  name: "Christopher Nolan",
  knownForDepartment: "Directing",
  profilePath: null,
  biography: "A director.",
  biographySource: "From Wikipedia, the free encyclopedia",
  birthday: null,
  deathday: null,
  placeOfBirth: null,
  popularity: null,
  homepage: null,
  alsoKnownAs: [],
  roleHints: ["director"],
  externalIds: {
    imdbId: null,
    facebookId: null,
    instagramId: null,
    twitterId: null,
    wikidataId: null,
    tiktokId: null,
    youtubeId: null,
  },
  images: { profiles: [] },
  canonicalRoute: {
    requestedRole: "director",
    requestedPath: "/director/christopher-nolan",
    actorPath: "/actor/christopher-nolan",
    directorPath: "/director/christopher-nolan",
    isCanonicalSlug: true,
  },
};

const pageCredit = (tmdbId: number, jobs: string[]) => ({
  mediaType: "movie",
  tmdbId,
  title: `Film ${tmdbId}`,
  originalTitle: null,
  posterPath: null,
  backdropPath: null,
  releaseDate: null,
  releaseYear: 2020,
  character: null,
  jobs,
  department: "Directing",
  episodeCount: null,
  voteAverage: null,
  voteCount: null,
});

describe("PersonDetailPage in Turkish", () => {
  it("renders Turkish tabs, order controls, decades and pagination", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    const orders: (string | null)[] = [];
    server.use(
      http.get("http://localhost/api/people/director/christopher-nolan", () =>
        HttpResponse.json({
          person,
          credits: {
            counts: {
              combined: { cast: 2, crew: 41 },
              movies: { cast: 2, crew: 41 },
              tv: { cast: 0, crew: 0 },
            },
            jobCounts: [{ job: "Director", count: 41 }],
          },
        }),
      ),
      http.get("http://localhost/api/people/director/christopher-nolan/credits", ({ request }) => {
        const params = new URL(request.url).searchParams;
        orders.push(params.get("order"));
        const items =
          params.get("offset") === "40"
            ? [pageCredit(41, ["Director"])]
            : Array.from({ length: 40 }, (_, index) =>
                pageCredit(index + 1, index === 0 ? ["Director", "Writer"] : ["Director"]),
              );
        return HttpResponse.json({ items, total: 41 });
      }),
    );

    renderWithProviders(<PersonDetailPage role="director" slug="christopher-nolan" />);

    expect(await screen.findByRole("tab", { name: "Ekip 41", selected: true })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Kadro 2" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Filmografi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "film ve dizi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "en yeni önce" })).toBeInTheDocument();
    expect(await screen.findByText("Director · Writer")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "2020'ler" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Daha fazla kredi yükle" }));
    expect(await screen.findByRole("link", { name: /Film 41/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Daha fazla kredi yükle" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "en yeni önce" }));
    await user.click(screen.getByText("En eski önce"));
    expect(await screen.findByRole("button", { name: "en eski önce" })).toBeInTheDocument();
    expect(orders).toContain("oldest");
  });
});
