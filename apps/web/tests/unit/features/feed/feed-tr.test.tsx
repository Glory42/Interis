import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { toFeedDays } from "@/features/feed/components/feed-days";
import { FeedDayList } from "@/features/feed/components/FeedDayList";
import { FeedTitleCard } from "@/features/feed/components/FeedTitleCard";
import { FeedFilterSentence } from "@/features/feed/components/FeedFilterSentence";
import { FeedRail } from "@/features/feed/components/FeedRail";
import { FeedGoalReached } from "@/features/feed/components/FeedGoalReached";
import { FindPeopleSection } from "@/features/feed/components/FindPeopleSection";
import { QuickLogComposer } from "@/features/feed/components/QuickLogComposer";
import { ReviewActivityCard } from "@/features/feed/components/ReviewActivityCard";
import { ReviewActivityDialog } from "@/features/feed/components/ReviewActivityDialog";
import { FollowsLine, TitlesLine } from "@/features/feed/components/FeedFoldedRows";
import type { FeedItem, FeedListPreview, FeedTitleGroup } from "@/features/feed/types";
import type { MeProfile } from "@/types/api";

const actor = { id: "u1", username: "glory42", displayUsername: null, avatarUrl: null };
const movie = { tmdbId: 1, title: "Clayface", posterPath: "/poster.jpg", releaseYear: 2026, mediaType: "movie" as const };

const group = (overrides: Partial<FeedTitleGroup> = {}): FeedTitleGroup => ({
  kind: "title",
  id: "a1",
  createdAt: "2026-11-02T21:40:00",
  actor,
  movie,
  seasonNumber: null,
  episodeNumber: null,
  watched: true,
  rewatch: false,
  rating: 8,
  liked: true,
  watchlisted: false,
  review: null,
  log: null,
  engagement: { likeCount: 0, commentCount: 0, viewerHasLiked: false },
  itemIds: ["a1"],
  ...overrides,
});

const episode = (id: string, episodeNumber: number | null, overrides: Partial<FeedTitleGroup> = {}) =>
  group({
    id,
    movie: { tmdbId: 46648, title: "True Detective", posterPath: null, releaseYear: 2014, mediaType: "tv" },
    seasonNumber: 1,
    episodeNumber,
    watched: false,
    rating: null,
    liked: true,
    review: null,
    ...overrides,
  });

const listPreview = (id: string, title: string, overrides: Partial<FeedListPreview> = {}): FeedListPreview => ({
  id,
  title,
  description: `${title} description`,
  isRanked: true,
  isPublic: true,
  derivedType: "movie",
  itemCount: 4,
  coverImages: [],
  ...overrides,
});

const metadata = {
  action: null,
  excerpt: null,
  targetUsername: null,
  rating: null,
  rewatch: null,
  containsSpoilers: null,
  reviewId: null,
  commentId: null,
  movieId: null,
  postId: null,
  postMediaId: null,
  postMediaType: null,
};

describe("Following Feed in Turkish", () => {
  it("localizes slate days and folded rows while keeping user content intact", async () => {
    setActiveLocale("tr", { persist: false });
    const days = toFeedDays([
      {
        kind: "episodes",
        key: "e1+e2",
        day: "2026-11-02",
        actor,
        movie: episode("e1", 1).movie,
        groups: [episode("e1", 1, { rating: 9 }), episode("e2", 2)],
      },
      { kind: "follows", key: "f1+f2", day: "2026-11-02", actor, usernames: ["reel_drifter", "nightowl"] },
      {
        kind: "titles",
        key: "l1+l2",
        day: "2026-11-02",
        action: "liked",
        actor,
        titles: [movie, { ...movie, tmdbId: 2, title: "Bleach" }],
      },
    ]);
    renderWithProviders(<FeedDayList isLoading={false} isError={false} days={days} />);

    expect(await screen.findByText("PZT · KAS 2")).toBeInTheDocument();
    expect(screen.getByText("HF 45")).toBeInTheDocument();
    expect(screen.getByText("2 bölümü puanladı ve beğendi")).toBeInTheDocument();
    expect(screen.getByText("2 kişiyi takip etti")).toBeInTheDocument();
    expect(screen.getByText("2 başlığı beğendi")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Bleach" })).toHaveAttribute("href", "/movies/2");
    expect(screen.getByRole("link", { name: "@nightowl" })).toHaveAttribute("href", "/profile/nightowl");
  });

  it("renders a Turkish watch card with localized verbs, dates and spoilers", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    renderWithProviders(
      <FeedTitleCard
        day="2026-11-02"
        group={group({
          rewatch: true,
          seasonNumber: 1,
          episodeNumber: 4,
          log: { id: "e1", watchedDate: "2026-10-26", rating: 8, rewatch: true },
          review: { id: "r1", content: "Snape kills Dumbledore", containsSpoilers: true, rating: 8 },
        })}
      />,
    );

    expect(await screen.findByText("tekrar izledi")).toBeInTheDocument();
    expect(screen.getByText("S01 · E04 · 26 EKİ tarihinde izlendi")).toBeInTheDocument();
    expect(screen.getByText("21:40")).toBeInTheDocument();
    expect(screen.getByText("8/10")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Yanıtla" })).toHaveAttribute("href", "/reviews/glory42/r1");
    expect(screen.queryByText(/Snape/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Spoilerları göster" }));
    expect(screen.getByText(/Snape kills Dumbledore/)).toBeInTheDocument();
  });

  it("updates a memoized feed card when the language switches without reloading", async () => {
    setActiveLocale("en", { persist: false });
    renderWithProviders(<FeedTitleCard day="2026-11-02" group={group()} />);
    expect(await screen.findByText("watched")).toBeInTheDocument();
    act(() => {
      setActiveLocale("tr", { persist: false });
    });
    expect(await screen.findByText("izledi")).toBeInTheDocument();
    expect(screen.queryByText("watched")).not.toBeInTheDocument();
  });

  it("localizes the filter sentence and options", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = renderWithProviders(<FeedFilterSentence filter="all" onChange={onChange} />);

    const trigger = await screen.findByRole("button", { name: /her şey/ });
    expect(container).toHaveTextContent("Takip ettiğin kişilerden her şey gösteriliyor.");
    await user.click(trigger);
    expect(screen.getByRole("menuitemradio", { name: "Diziler" })).toBeInTheDocument();
    await user.click(screen.getByRole("menuitemradio", { name: "Filmler" }));
    expect(onChange).toHaveBeenCalledWith("movie");
  });

  it("localizes folded list rows, previews and expand controls", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    const lists = Array.from({ length: 5 }, (_, index) => listPreview(`list-${index + 1}`, `List ${index + 1}`));
    const days = toFeedDays([
      { kind: "lists", key: "l1+l5", day: "2026-11-02", createdAt: "2026-11-02T21:40:00Z", actor, lists },
    ]);
    renderWithProviders(<FeedDayList isLoading={false} isError={false} days={days} />);

    expect(await screen.findByText("5 liste oluşturdu")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /List 1/ });
    expect(link).toHaveTextContent("4 öğe");
    expect(link).toHaveTextContent("Film");
    expect(link).toHaveTextContent("Sıralı");
    await user.click(screen.getByRole("button", { name: "+2 daha fazla liste" }));
    expect(screen.getByRole("button", { name: "Daha az liste göster" })).toHaveAttribute("aria-expanded", "true");
  });

  it("capitalizes Turkish compact folded rows with Turkish dotted İ", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <>
        <TitlesLine
          variant="compact"
          row={{
            kind: "titles",
            key: "l1+l2",
            day: "2026-11-02",
            action: "watchlisted",
            actor,
            titles: [movie, { ...movie, tmdbId: 2, title: "Bleach" }],
          }}
        />
        <FollowsLine
          variant="compact"
          row={{ kind: "follows", key: "f1+f2", day: "2026-11-02", actor, usernames: ["reel_drifter", "nightowl"] }}
        />
      </>,
    );

    expect(await screen.findByText("İzleme listesine 2 başlık ekledi ·")).toBeInTheDocument();
    expect(screen.getByText("2 kişiyi takip etti ·")).toBeInTheDocument();
    expect(screen.queryByText(/^Izleme/)).not.toBeInTheDocument();
  });

  it("localizes the rail and weekly numbers", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <FeedRail
        films={[{ tmdbId: 1, title: "Resident Evil", posterPath: null, releaseYear: 2026 }]}
        shows={[{ tmdbId: 1396, title: "Breaking Bad", posterPath: null, firstAirYear: 2008 }]}
        week={{ logs: 3, averageRating: 9, episodes: 416 }}
        isLoading={false}
        now={new Date(2026, 10, 6)}
      />,
    );

    expect(await screen.findByRole("region", { name: "Şimdi gösterimde" })).toBeInTheDocument();
    expect(screen.getByText("Şimdi gösterimde · HF 45")).toBeInTheDocument();
    expect(screen.getByText("Televizyonda")).toBeInTheDocument();
    const week = screen.getByRole("region", { name: "Haftan" });
    expect(week).toHaveTextContent("Kaydedilen");
    expect(week).toHaveTextContent("Ort. puan");
    expect(week).toHaveTextContent("9,0");
    expect(week).toHaveTextContent("Bölümler");
  });

  it("localizes the goal note and the find-people section", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(http.get("*/api/social/suggestions", () => HttpResponse.json([])));
    const first = renderWithProviders(
      <FeedGoalReached
        userId="u-tr-goal"
        username="glory42"
        goal={{ year: 2026, targetFilms: 10, targetSeries: null, filmsWatched: 11, seriesWatched: 0, reached: true }}
      />,
    );
    const status = await screen.findByRole("status", { name: "2026 hedefine ulaşıldı" });
    expect(status).toHaveTextContent("10 filmden 11 tanesi bu yıl kaydedildi.");
    expect(screen.getByRole("link", { name: "Yılını gör" })).toHaveAttribute("href", "/profile/glory42/stats");
    first.unmount();

    renderWithProviders(<FindPeopleSection />);
    expect(await screen.findByText("Takip edecek kişiler bul")).toBeInTheDocument();
    expect(screen.getByText("Zevke göre")).toBeInTheDocument();
    expect(screen.getByText("Henüz kimseyi takip etmiyorsun. Bu kişiler senin izlediklerini izliyor.")).toBeInTheDocument();
  });

  it("localizes the quick log composer and maps API errors", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    const me = { id: "u1", username: "glory42", avatarUrl: null } as MeProfile;
    server.use(
      http.post("*/api/posts", () =>
        HttpResponse.json({ error: { message: "English detail", code: "SERVER_ERROR" } }, { status: 500 }),
      ),
    );
    renderWithProviders(<QuickLogComposer user={me} />);

    const box = await screen.findByPlaceholderText("Bu gece ne izledin?");
    await user.type(box, "Clayface");
    await user.click(screen.getByRole("button", { name: "Kaydet" }));
    expect(
      await screen.findByText("Bizim tarafımızda bir şeyler ters gitti. Lütfen tekrar dene."),
    ).toBeInTheDocument();
  });

  it("shows Turkish locked copy when signed out of the composer", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<QuickLogComposer user={null} />);
    expect(await screen.findByText("Günlük konsolu kilitli")).toBeInTheDocument();
    expect(screen.getByText("Hızlı günlük kayıtları paylaşmak için giriş yap.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Giriş yap" })).toHaveAttribute("href", "/login");
  });
});

describe("Review activity in Turkish", () => {
  const reviewItem = (overrides: Partial<FeedItem> = {}): FeedItem => ({
    id: "act-1",
    type: "review",
    kind: "review",
    createdAt: "2026-11-02T21:40:00Z",
    actor,
    movie,
    post: null,
    review: { id: "r1", content: "Gizli son", containsSpoilers: true, rating: 8 },
    metadata: { ...metadata, rating: 8 },
    engagement: { likeCount: 2, commentCount: 1, viewerHasLiked: false },
    ...overrides,
  });

  it("renders the review card in Turkish without translating the review text", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    renderWithProviders(<ReviewActivityCard item={reviewItem()} />);

    expect(await screen.findByText(/İnceledi/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clayface" })).toHaveAttribute("href", "/movies/1");
    expect(screen.getByAltText("Clayface afişi")).toBeInTheDocument();
    expect(screen.queryByText("Gizli son")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Spoiler içerir — göster" }));
    expect(screen.getByText("Gizli son")).toBeInTheDocument();
  });

  it("keeps Turkish half-step ratings intact for rockets and visible copy", async () => {
    setActiveLocale("tr", { persist: false });
    const item = reviewItem({
      review: { id: "r1", content: "Yarım puanlık inceleme", containsSpoilers: false, rating: 8.5 },
      metadata: { ...metadata, rating: 8.5 },
    });
    const { container } = renderWithProviders(<ReviewActivityCard item={item} />);

    expect(await screen.findByText("Yarım puanlık inceleme")).toBeInTheDocument();
    expect(container).toHaveTextContent("8,5/10");
    expect(screen.getByRole("img", { name: "10 üzerinden 8,5" })).toBeInTheDocument();
  });

  it("renders the review dialog chrome and error in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/users/cinefan/reviews/r1", () => HttpResponse.json({ error: "nope" }, { status: 500 })),
    );
    renderWithProviders(
      <ReviewActivityDialog reviewId="r1" reviewOwnerUsername="cinefan" isOpen onClose={() => {}} />,
    );

    expect(await screen.findByText("İnceleme konusu")).toBeInTheDocument();
    expect(await screen.findByText("Bu inceleme yüklenemedi.")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "İnceleme penceresini kapat" }).length).toBeGreaterThan(0);
  });
});
