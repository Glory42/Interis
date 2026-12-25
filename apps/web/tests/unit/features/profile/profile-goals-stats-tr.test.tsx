import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { WatchGoalCard } from "@/features/profile/components/goal/WatchGoalCard";
import { ProfileStatsPage } from "@/features/profile/pages/ProfileStatsPage";
import type { WatchGoal } from "@/features/profile/goal-api";

const NOW = new Date(2026, 10, 16);

const goalOf = (overrides: Partial<WatchGoal> = {}): WatchGoal => ({
  year: 2026,
  today: "2026-11-16",
  goal: { targetFilms: 52, targetSeries: null },
  films: { watched: 40, target: 52, pace: { status: "ahead", expected: 46, diff: -6 } },
  series: { watched: 3, target: null, pace: null },
  reached: false,
  years: [{ year: 2026, targetFilms: 52, targetSeries: null }],
  ...overrides,
});

const NO_GOAL = goalOf({
  goal: null,
  films: { watched: 12, target: null, pace: null },
  years: [],
});

const statsFixture = {
  entriesPerMonth: [{ month: "2026-11", count: 4 }],
  ratingDistribution: [{ rating: 8, count: 3 }],
  topGenres: [{ genre: "Thriller", count: 198 }],
  topDirectors: [{ director: "David Fincher", count: 4, slug: "david-fincher" }],
  logsPerDay: [{ day: "2026-11-02", count: 4 }],
  averageRating: 7.4,
  ratedLogCount: 589,
  hoursWatched: 612,
};

const serveGoal = (body: WatchGoal) =>
  server.use(http.get("*/api/users/glory42/goal", () => HttpResponse.json(body)));

const profile = (logged: number) => ({
  id: "u1",
  username: "glory42",
  isAdmin: false,
  stats: { movieEntryCount: logged, serialEntryCount: 0, reviewCount: 85 },
});

const serveStats = (logged: number) =>
  server.use(
    http.get("*/api/users/glory42/stats/detailed", () => HttpResponse.json(statsFixture)),
    http.get("*/api/users/glory42/goal", () => HttpResponse.json(NO_GOAL)),
    http.get("*/api/users/glory42", () => HttpResponse.json(profile(logged))),
  );

const signedInAs = (username: string) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(authKeys.me, { id: "x", username });
  return queryClient;
};

describe("profile goals in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("asks the owner for a goal and opens the localized editor", async () => {
    serveGoal(NO_GOAL);
    const user = userEvent.setup();
    renderWithProviders(<WatchGoalCard username="glory42" isOwner now={NOW} />, {
      queryClient: signedInAs("glory42"),
    });

    expect(
      await screen.findByText("2026 yılında 12 film ve 3 dizi kaydettin. Kaçını izleyeceksin?"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hedef belirle" }));

    expect(screen.getByRole("form", { name: "2026 izleme hedefi" })).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: "Filmler" })).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: "Dizi" })).toBeInTheDocument();
    expect(screen.getByText(/En fazla 2\.000\./)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hedefi kaydet" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "İptal" })).toBeInTheDocument();
  });

  it("shows localized progress, pace and reached state", async () => {
    serveGoal(
      goalOf({
        films: { watched: 49, target: 52, pace: { status: "ahead", expected: 46, diff: 3 } },
      }),
    );
    renderWithProviders(<WatchGoalCard username="glory42" isOwner={false} now={NOW} />);

    expect(await screen.findByRole("progressbar", { name: "Filmler: 52 hedefinden 49" })).toBeInTheDocument();
    expect(screen.getByText("3 önde")).toBeInTheDocument();
  });

  it("celebrates a reached goal in Turkish", async () => {
    serveGoal(
      goalOf({
        goal: { targetFilms: 52, targetSeries: 5 },
        films: { watched: 55, target: 52, pace: { status: "reached", expected: 52, diff: 3 } },
        series: { watched: 5, target: 5, pace: { status: "reached", expected: 5, diff: 0 } },
        reached: true,
      }),
    );
    renderWithProviders(<WatchGoalCard username="glory42" isOwner={false} now={NOW} />);

    expect(await screen.findByText("Hedefe ulaşıldı")).toBeInTheDocument();
    expect(screen.getByText("Ulaşıldı · 3 fazla")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Dizi: 5 hedefinden 5" })).toBeInTheDocument();
  });
});

describe("profile stats page in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("localizes headlines, numbers, chart labels and dates", async () => {
    serveStats(1563);
    renderWithProviders(<ProfileStatsPage username="glory42" now={new Date(2026, 10, 7)} />);

    expect(await screen.findByText("1.563")).toBeInTheDocument();
    expect(screen.getByText("85")).toBeInTheDocument();
    expect(screen.getByText("7,4")).toBeInTheDocument();
    expect(screen.getByText("612 sa")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "2026 makaralarda: 4 kayıt" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Pzt, 2 Kas: 4 kayıt" })).toHaveAttribute(
      "title",
      "Pzt, 2 Kas: 4 kayıt",
    );
    expect(screen.getByLabelText("Kas: 4 kayıt")).toBeInTheDocument();
    expect(screen.getByLabelText("Eki: 0 kayıt")).toBeInTheDocument();
    expect(screen.getByText("Ort. 7,4").parentElement).toContainElement(
      screen.getByText("Puanlar · 589 puanlı kayıt"),
    );
    expect(screen.getByText("En çok izlenen türler")).toBeInTheDocument();
    expect(screen.getByText("En çok izlenen yönetmenler")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /David Fincher/ })).toBeInTheDocument();
  });

  it("tells the owner how many logs remain before stats start", async () => {
    serveStats(2);
    renderWithProviders(<ProfileStatsPage username="glory42" />, {
      queryClient: signedInAs("glory42"),
    });
    expect(
      await screen.findByText("İstatistiklerinin başlaması için 3 kayıt daha."),
    ).toBeInTheDocument();
  });
});
