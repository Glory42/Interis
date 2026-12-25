import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { DiaryEntryItem } from "@/features/diary/components/DiaryEntry";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import type { DiaryEntry } from "@/types/api";

const entry: DiaryEntry = {
  id: "entry-1",
  watchedDate: "2026-01-15",
  rating: 8,
  rewatch: true,
  movieId: 550,
  createdAt: "2026-01-02T12:00:00.000Z",
  updatedAt: "2026-01-02T12:00:00.000Z",
  movieTmdbId: 550,
  movieTitle: "Dövüş Kulübü",
  moviePosterPath: "/fight-club.jpg",
  movieReleaseYear: 1999,
  reviewId: "review-1",
  reviewContent: "İlk kez bu kadar dikkatli izledim.",
  reviewContainsSpoilers: true,
  reviewCreatedAt: "2026-01-03T12:00:00.000Z",
  translationFallback: false,
};

describe("DiaryEntryItem in Turkish", () => {
  it("localizes the labels, aria text and dates while keeping the user's review intact", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<DiaryEntryItem entry={entry} />);

    expect(await screen.findByRole("img", { name: "Dövüş Kulübü afişi" })).toBeInTheDocument();
    expect(screen.getByText("İzlendi 15.01.2026 • Kaydedildi 02.01.2026")).toBeInTheDocument();
    expect(screen.getByText("Puan: 8/10")).toBeInTheDocument();
    expect(screen.getByText("Tekrar izleme")).toBeInTheDocument();
    expect(screen.getByText("Spoiler")).toBeInTheDocument();
    expect(screen.getByText("İlk kez bu kadar dikkatli izledim.")).toBeInTheDocument();
    expect(screen.getByText("İnceleme 03.01.2026 tarihinde oluşturuldu")).toBeInTheDocument();
  });

  it("keeps the English labels unchanged", async () => {
    renderWithProviders(<DiaryEntryItem entry={entry} />);

    expect(await screen.findByRole("img", { name: "Dövüş Kulübü poster" })).toBeInTheDocument();
    expect(screen.getByText("Watched 1/15/2026 • Logged 1/2/2026")).toBeInTheDocument();
    expect(screen.getByText("Score: 8/10")).toBeInTheDocument();
    expect(screen.getByText("Rewatch")).toBeInTheDocument();
    expect(screen.getByText("Spoilers")).toBeInTheDocument();
    expect(screen.getByText("Review created on 1/3/2026")).toBeInTheDocument();
  });
});
