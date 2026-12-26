import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { ProfileListDetailPage } from "@/features/profile/pages/ProfileListDetailPage";
import { ProfileListsPage } from "@/features/profile/pages/ProfileListsPage";
import { ProfileWatchingPage } from "@/features/profile/pages/ProfileWatchingPage";
import { ProfileWatchlistPage } from "@/features/profile/pages/ProfileWatchlistPage";

const listSummary = (id: string, title: string, derivedType: string | null, isPublic: boolean) => ({
  id,
  userId: "user_1",
  title,
  description: `${title} description`,
  isRanked: false,
  isPublic,
  derivedType,
  itemCount: 3,
  createdAt: "2026-10-01T10:00:00.000Z",
  updatedAt: "2026-11-01T10:00:00.000Z",
  coverImages: [],
});

const LISTS = [
  listSummary("l1", "Cooking Shows", "serial", false),
  listSummary("l2", "Late Night Films", "movie", true),
  listSummary("l3", "Red Flags", "mixed", false),
  listSummary("l4", "Comfort Shows", "serial", true),
];

const listDetail = {
  id: "l1",
  userId: "user_1",
  title: "Rewatch every winter",
  description: "The ones I put on when it gets dark at five.",
  isRanked: true,
  isPublic: true,
  derivedType: "movie",
  createdAt: "2026-10-01T10:00:00.000Z",
  updatedAt: "2026-11-01T10:00:00.000Z",
  itemCount: 2,
  likeCount: 2,
  likedByViewer: false,
  items: [
    { id: "i1", position: 1, itemType: "movie", note: "Every December, without fail.", tmdbId: 550, title: "Fight Club", posterPath: null, releaseYear: 1999, ownerRating: 9, credit: "David Fincher" },
    { id: "i2", position: 2, itemType: "movie", note: null, tmdbId: 13, title: null, posterPath: null, releaseYear: null, ownerRating: null, credit: null },
  ],
};

const shelfItem = (tmdbId: number, title: string, mediaType: "movie" | "tv") => ({
  tmdbId,
  title,
  posterPath: null,
  releaseYear: mediaType === "tv" ? null : 2020,
  runtime: null,
  genres: null,
  mediaType,
  lastInteractionAt: "2026-02-01T12:00:00.000Z",
});

const series = {
  tmdbId: 209867,
  title: "Frieren",
  posterPath: null,
  backdropPath: null,
  firstAirYear: 2023,
  numberOfSeasons: 1,
  numberOfEpisodes: 28,
  watchedEpisodesCount: 21,
  progressPercent: 75,
  lastWatchedAt: "2026-11-01T20:00:00",
  currentEpisode: { seasonNumber: 1, episodeNumber: 22, name: "Episode 22" },
};

const signedInAs = (username: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, { id: "user_1", username });
  return queryClient;
};

describe("profile lists pages in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("localizes the list count sentence and filters", async () => {
    const user = userEvent.setup();
    server.use(http.get("*/api/users/karya/lists", () => HttpResponse.json(LISTS)));
    const { container } = renderWithProviders(<ProfileListsPage username="karya" />, {
      queryClient: signedInAs("karya"),
    });

    expect(await screen.findByText("Late Night Films")).toBeInTheDocument();
    expect(container).toHaveTextContent("4 liste gösteriliyor · tüm türler · tüm görünürlükler.");
    expect(screen.getByRole("link", { name: "Yeni liste" })).toHaveAttribute(
      "href",
      "/profile/karya/lists/new",
    );

    await user.click(screen.getByRole("button", { name: "Listeleri türe göre filtrele" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Dizi listeleri 2" }));
    expect(container).toHaveTextContent("2 liste gösteriliyor · dizi listeleri · tüm görünürlükler.");

    await user.click(screen.getByRole("button", { name: "Listeleri görünürlüğe göre filtrele" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Yalnızca gizli 1" }));
    expect(container).toHaveTextContent("1 liste gösteriliyor · dizi listeleri · yalnızca gizli.");
  });

  it("formats list filter hint counts with Turkish grouping", async () => {
    const user = userEvent.setup();
    const manyLists = Array.from({ length: 1000 }, (_, index) =>
      listSummary(
        `list-${index}`,
        `Liste ${index}`,
        index === 0 ? "movie" : "serial",
        index % 2 === 0,
      ),
    );
    server.use(http.get("*/api/users/karya/lists", () => HttpResponse.json(manyLists)));
    renderWithProviders(<ProfileListsPage username="karya" />, {
      queryClient: signedInAs("karya"),
    });

    expect(await screen.findByText("Liste 999")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Listeleri türe göre filtrele" }));
    expect(screen.getByRole("menuitemradio", { name: /Tüm türler 1\.000/ })).toBeInTheDocument();
    expect(screen.getByRole("menuitemradio", { name: /Dizi listeleri 999/ })).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Listeleri görünürlüğe göre filtrele" }));
    expect(screen.getByRole("menuitemradio", { name: /Tüm görünürlükler 1\.000/ })).toBeInTheDocument();
    expect(screen.getByRole("menuitemradio", { name: /Yalnızca herkese açık 500/ })).toBeInTheDocument();
  });

  it("explains an empty filtered list and resets the filters", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("*/api/users/karya/lists", () =>
        HttpResponse.json([listSummary("l1", "Cooking Shows", "serial", false)]),
      ),
    );
    renderWithProviders(<ProfileListsPage username="karya" />, {
      queryClient: signedInAs("karya"),
    });

    expect(await screen.findByText("Cooking Shows")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Listeleri türe göre filtrele" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Karma listeler 0" }));

    expect(screen.getByText("Henüz karma listeler yok.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Filtreleri sıfırla" }));
    expect(screen.getByText("Cooking Shows")).toBeInTheDocument();
  });

  it("localizes the list detail slate, actions, kinds and view controls", async () => {
    server.use(http.get("*/api/lists/l1", () => HttpResponse.json(listDetail)));
    const { container } = renderWithProviders(
      <ProfileListDetailPage username="glory42" listId="l1" />,
      { queryClient: signedInAs("viewer") },
    );

    expect(await screen.findByRole("heading", { name: "Rewatch every winter" })).toBeInTheDocument();
    expect(screen.getByText("Liste · Sıralı · 2 film · Herkese açık")).toBeInTheDocument();
    expect(screen.getByText("glory42 tarafından · Güncelleme: 1 Kas")).toBeInTheDocument();
    expect(container).toHaveTextContent("2 film · glory42 tarafından sıralandı");
    expect(screen.getByText("The ones I put on when it gets dark at five.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bu listeyi beğen" })).toHaveTextContent("Beğen · 2");
    expect(screen.getByRole("button", { name: "Sıralı satırlar" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Afiş ızgarası" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("profile watchlist and watching pages in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("localizes the watchlist sentence, filters and card verb", async () => {
    const user = userEvent.setup();
    const types: (string | null)[] = [];
    server.use(
      http.get("*/api/users/cinephile/watchlist", ({ request }) => {
        const type = new URL(request.url).searchParams.get("type");
        types.push(type);
        const counts = { movie: 70, tv: 1 };
        return HttpResponse.json(
          type === "tv"
            ? { items: [shelfItem(2, "Queued Show", "tv")], total: 1, counts }
            : { items: [shelfItem(1, "Queued Film", "movie")], total: 71, counts },
        );
      }),
    );
    const { container } = renderWithProviders(<ProfileWatchlistPage username="cinephile" />);

    expect(await screen.findByText("Queued Film")).toBeInTheDocument();
    expect(container).toHaveTextContent("71 film ve dizi izleme listesinde gösteriliyor.");
    expect(screen.getByText(/eklendi/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /film ve dizi/ }));
    await user.click(screen.getByRole("menuitemradio", { name: "Diziler · 1" }));

    expect(await screen.findByText("Queued Show")).toBeInTheDocument();
    expect(screen.queryByText("Queued Film")).not.toBeInTheDocument();
    expect(types).toEqual(["all", "tv"]);
  });

  it("localizes the watching page and its empty state", async () => {
    server.use(
      http.get("*/api/users/cinephile/serials/currently-watching", () => HttpResponse.json([series])),
    );
    renderWithProviders(<ProfileWatchingPage username="cinephile" />);

    expect(await screen.findByRole("region", { name: "İzlenenler" })).toBeInTheDocument();
    expect(screen.getByText("1 dizi devam ediyor.")).toBeInTheDocument();
    expect(screen.getByText("Sıradaki · S01E22")).toBeInTheDocument();
  });

  it("shows the localized watching empty state to owners", async () => {
    server.use(
      http.get("*/api/users/cinephile/serials/currently-watching", () => HttpResponse.json([])),
    );
    renderWithProviders(<ProfileWatchingPage username="cinephile" />, {
      queryClient: signedInAs("cinephile"),
    });

    expect(await screen.findByRole("link", { name: "Bir dizi bul →" })).toHaveAttribute("href", "/serials");
    expect(screen.queryByText("Şu anda devam eden bir dizi yok.")).not.toBeInTheDocument();
  });
});
