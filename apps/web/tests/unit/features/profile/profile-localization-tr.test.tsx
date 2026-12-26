import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { ProfileActions } from "@/features/profile/components/ProfileActions";
import { ProfileHeaderCompact } from "@/features/profile/components/ProfileHeaderCompact";
import { ProfileTabs } from "@/features/profile/components/ProfileTabs";
import { DiaryRow } from "@/features/profile/components/diary/DiaryRow";
import { toDiaryMonths, toDiaryRows } from "@/features/profile/components/diary/diary-model";
import { ProfileReviewRow } from "@/features/profile/components/ProfileReviewRow";
import { ProfileWatchingRow } from "@/features/profile/components/ProfileWatchingRow";
import { DiaryMilestones } from "@/features/profile/components/milestones/DiaryMilestones";
import { toDiaryMilestones } from "@/features/profile/components/milestones/diary-milestones";
import type { DiaryItem, UserReview } from "@/features/profile/api";
import type { CurrentlyWatchingSeries } from "@/features/profile/api/schemas";
import type { DiaryRow as DiaryRowModel } from "@/features/profile/components/diary/diary-model";
import type { PublicProfile } from "@/types/api";

const profile = (overrides: Partial<PublicProfile> = {}): PublicProfile => ({
  id: "u1",
  username: "glory42",
  displayUsername: "glory42",
  bio: "Selamlar :))",
  location: "Andromeda",
  avatarUrl: null,
  favoriteGenres: ["Science Fiction", "Thriller"],
  isAdmin: false,
  createdAt: "2026-03-14T10:00:00.000Z",
  ...overrides,
});

const review = (overrides: Partial<UserReview> = {}): UserReview => ({
  id: "r1",
  content: "Dc character when someone is not happly married",
  containsSpoilers: false,
  rating: 8,
  createdAt: "2026-11-02T21:40:00",
  updatedAt: "2026-11-02T21:40:00",
  tmdbId: 1,
  title: "Clayface",
  posterPath: null,
  releaseYear: 2026,
  mediaType: "movie",
  ...overrides,
});

const diaryRow = (overrides: Partial<DiaryRowModel> = {}): DiaryRowModel => ({
  id: "d1",
  channel: "movie",
  title: "Godzilla Minus Zero",
  posterPath: null,
  tmdbId: 7,
  releaseYear: 2026,
  watchedDate: "2026-10-28",
  rating: 7.5,
  rewatch: true,
  review: { id: "r1", content: "Loud and lovely.", containsSpoilers: false },
  isLiked: true,
  tags: [],
  dateParts: { month: "EKİ", day: "28", year: "2026", monthKey: "2026-10" },
  showMonthCell: true,
  dayLabel: { day: "28", weekday: "ÇAR", count: 2 },
  ...overrides,
});

const diaryItem = (id: string, mediaType: DiaryItem["mediaType"], watchedDate: string): DiaryItem => ({
  id,
  mediaType,
  watchedDate,
  rating: null,
  rewatch: false,
  liked: false,
  createdAt: `${watchedDate}T12:00:00.000Z`,
  updatedAt: `${watchedDate}T12:00:00.000Z`,
  media: { tmdbId: Number(id), title: `Title ${id}`, posterPath: null, releaseYear: 2026 },
  review: null,
  tags: [],
});

const watchingSeries = (overrides: Partial<CurrentlyWatchingSeries> = {}): CurrentlyWatchingSeries => ({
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
  ...overrides,
});

describe("profile chrome in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("localizes the header, counts, joined date and preserves user content", async () => {
    const { container } = renderWithProviders(
      <ProfileHeaderCompact
        profile={profile()}
        stats={{ logged: 1563, reviews: 85, following: 6, followers: 3 }}
      />,
    );

    expect(await screen.findByRole("heading", { name: "glory42" })).toBeInTheDocument();
    expect(container).toHaveTextContent("1.563 kayıt · 85 inceleme · 6 takip · 3 takipçi");
    expect(screen.getByText("Profil · glory42")).toBeInTheDocument();
    expect(screen.getByText("Mar 2026 tarihinde katıldı")).toBeInTheDocument();
    expect(screen.getByText("Selamlar :))")).toBeInTheDocument();
    expect(screen.getByText("Andromeda", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Bilim Kurgu · Gerilim", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("sevdiği türler", { exact: false })).toBeInTheDocument();
  });

  it("localizes profile actions and their menu", async () => {
    const user = userEvent.setup();
    const handlers = { onToggleFollow: vi.fn(), onToggleMute: vi.fn(), onToggleBlock: vi.fn() };
    renderWithProviders(
      <ProfileActions
        mode="viewer"
        username="mira"
        isFollowing={false}
        isMuted={false}
        isBlocked={false}
        isBusy={false}
        {...handlers}
      />,
    );

    const follow = await screen.findByRole("button", { name: "Kullanıcıyı takip et" });
    expect(follow).toHaveTextContent("Takip et");
    await user.click(screen.getByRole("button", { name: "Diğer işlemler" }));
    await user.click(screen.getByRole("menuitem", { name: "Kullanıcıyı sessize al" }));
    expect(handlers.onToggleMute).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Diğer işlemler" }));
    expect(screen.getByRole("menuitem", { name: "Kullanıcıyı engelle" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Sessize al" })).not.toBeInTheDocument();
  });

  it("localizes the owner action", async () => {
    const handlers = { onToggleFollow: vi.fn(), onToggleMute: vi.fn(), onToggleBlock: vi.fn() };
    renderWithProviders(
      <ProfileActions mode="owner" username="mira" isFollowing={false} isMuted={false} isBlocked={false} isBusy={false} {...handlers} />,
    );
    expect(await screen.findByRole("link", { name: "Profili düzenle" })).toHaveAttribute("href", "/settings/profile");
  });

  it("localizes the guest follow action", async () => {
    const handlers = { onToggleFollow: vi.fn(), onToggleMute: vi.fn(), onToggleBlock: vi.fn() };
    renderWithProviders(
      <ProfileActions mode="guest" username="mira" isFollowing={false} isMuted={false} isBlocked={false} isBusy={false} {...handlers} />,
    );
    expect(await screen.findByRole("link", { name: "Takip et" })).toHaveAttribute("href", "/login?redirect=%2Fprofile%2Fmira");
  });

  it("localizes the profile tabs and switches live on locale change", async () => {
    setActiveLocale("en", { persist: false });
    renderWithProviders(<ProfileTabs username="glory42" activeTab="diary" />);

    expect(await screen.findByRole("navigation", { name: "Profile sections" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Overview" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Stats" })).toBeInTheDocument();

    act(() => {
      setActiveLocale("tr", { persist: false });
    });

    expect(await screen.findByRole("navigation", { name: "Profil bölümleri" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Genel bakış" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Günlük" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İzlenenler" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İncelemeler" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Beğeniler" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İzleme listesi" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Listeler" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İstatistikler" })).toBeInTheDocument();
  });

  it("re-measures the active tab indicator after a live locale switch", async () => {
    setActiveLocale("en", { persist: false });
    renderWithProviders(<ProfileTabs username="glory42" activeTab="diary" />);

    const link = await screen.findByRole("link", { name: "Diary" });
    const nav = screen.getByRole("navigation", { name: "Profile sections" });
    const indicator = nav.querySelector("div");
    expect(indicator).toBeTruthy();

    Object.defineProperty(link, "offsetLeft", { configurable: true, value: 44 });
    Object.defineProperty(link, "offsetWidth", { configurable: true, value: 90 });
    act(() => {
      setActiveLocale("tr", { persist: false });
    });

    expect(await screen.findByRole("link", { name: "Günlük" })).toBe(link);
    expect(indicator).toHaveStyle({
      transform: "translateX(44px)",
      width: "90px",
    });
  });
});

describe("diary and review rows in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("localizes diary dates, months and row labels without touching the note", async () => {
    const rows = toDiaryRows([diaryItem("1", "movie", "2026-11-02"), diaryItem("2", "tv", "2026-10-28")]);
    const months = toDiaryMonths(rows, false);

    expect(rows[0]!.dateParts.month).toBe("KAS");
    expect(rows[0]!.dayLabel).toEqual({ day: "02", weekday: "PZT", count: 1 });
    expect(months.map((month) => month.label)).toEqual(["KASIM 2026", "EKİM 2026"]);

    renderWithProviders(<DiaryRow row={diaryRow({ note: "with grandma" })} username="glory42" />);
    expect(await screen.findByText("Film · tekrar · çift gösterim")).toBeInTheDocument();
    expect(screen.getByLabelText("Özel not")).toBeInTheDocument();
    expect(screen.getByText("with grandma")).toBeInTheDocument();
    expect(screen.getByLabelText("Tekrar izleme")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İnceleme" })).toBeInTheDocument();
  });

  it("localizes milestones and the milestone strip", () => {
    const milestones = toDiaryMilestones(["2026-03-01", "2026-03-01"], 100);
    expect(milestones).toEqual([
      { id: "double-feature", label: "Çift gösterim", detail: "Aynı günde iki veya daha fazla kayıt." },
      { id: "century-screening", label: "Yüzüncü gösterim", detail: "100 kayıt ve saymaya devam." },
    ]);
    const week = ["2026-03-01", "2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05", "2026-03-06", "2026-03-07"];
    expect(toDiaryMilestones(week, 7)).toEqual([
      { id: "one-week-run", label: "Bir haftalık seri", detail: "Üst üste 7 gün." },
    ]);

    render(
      <DiaryMilestones items={[diaryItem("1", "movie", "2026-03-01"), diaryItem("2", "movie", "2026-03-01")]} totalLogs={2} />,
    );
    expect(screen.getByRole("region", { name: "Günlük kilometre taşları" })).toBeInTheDocument();
    expect(screen.getByText("Vitrin")).toBeInTheDocument();
    expect(screen.getByText("1 kazanıldı")).toBeInTheDocument();
    expect(screen.getByText("Çift gösterim")).toBeInTheDocument();
  });

  it("localizes review kickers, spoilers and read link", async () => {
    renderWithProviders(<ProfileReviewRow review={review()} username="glory42" />);
    expect(await screen.findByText("Film · 2 Kas Pzt incelendi · HF 45")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Oku →" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "“Dc character when someone is not happly married”" })).toBeInTheDocument();
  });

  it("localizes the spoiler reveal and missing-date fallback", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <ProfileReviewRow
        review={review({ mediaType: "tv", containsSpoilers: true, content: "Snape kills Dumbledore", createdAt: "nope" })}
        username="glory42"
      />,
    );
    expect(await screen.findByText("Dizi · incelendi")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "⚠ Spoiler · göster" }));
    expect(screen.getByText("“Snape kills Dumbledore”")).toBeInTheDocument();
  });

  it("localizes the watching row, dates and mark-next button", async () => {
    renderWithProviders(
      <ProfileWatchingRow series={watchingSeries()} isOwner={false} now={new Date(2026, 10, 7)} />,
    );
    expect(await screen.findByText("Sıradaki · S01E22")).toBeInTheDocument();
    expect(screen.getByText("21/28 bölüm · son izlenen 1 Kas Paz")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "28 bölümden 21 bölüm izlendi" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Frieren/ })).toBeInTheDocument();
  });

  it("localizes the owner's mark-next button", async () => {
    renderWithProviders(<ProfileWatchingRow series={watchingSeries()} isOwner now={new Date(2026, 10, 7)} />);
    expect(
      await screen.findByRole("button", { name: "S01E22 bölümünü izlendi olarak işaretle" }),
    ).toHaveTextContent("✓ S01E22");
  });
});
