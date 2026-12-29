import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "../../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { buildStory } from "@/features/interis-wrap/story/build-story";
import { StorySlideRenderer } from "@/features/interis-wrap/story/story-slide-renderer";
import type { StoryActions, StorySlide } from "@/features/interis-wrap/story/story.types";
import { emptyYear, fullYear } from "../interis-wrap-fixtures";

const actions: StoryActions = {
  begin: vi.fn(),
  next: vi.fn(),
  previous: vi.fn(),
  togglePause: vi.fn(),
  share: vi.fn(),
  replay: vi.fn(),
  isPaused: false,
  reducedMotion: true,
};

const find = (slides: StorySlide[], kind: StorySlide["kind"]) =>
  slides.find((slide) => slide.kind === kind);

const renderSlide = async (
  slide: StorySlide | undefined,
  { isOwner = true, isLoggedIn = true }: { isOwner?: boolean; isLoggedIn?: boolean } = {},
) => {
  expect(slide).toBeDefined();
  const result = renderWithProviders(
    <div data-testid="slide-root">
      <StorySlideRenderer
        slide={slide!}
        actions={actions}
        username="glory42"
        year={2025}
        isOwner={isOwner}
        isLoggedIn={isLoggedIn}
      />
    </div>,
  );
  await screen.findByTestId("slide-root");
  return result;
};

describe("recap closing slides (Turkish)", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the localized persona copy, traits and share action", async () => {
    const slides = buildStory(fullYear());
    await renderSlide(find(slides, "persona"));

    expect(screen.getByText("Karar")).toBeInTheDocument();
    expect(screen.getByText("Bu yıl sen:")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Zaman Yolcusu" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Yılı geçmişte geçirdin. Orada daha güzeldi."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Medyan izlediğin filmin çıkış yılı 1999. İzlediklerinin %10 kadarı 1980 öncesi yapılmıştı.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("1990'lar")).toBeInTheDocument();
    expect(screen.getByText("Drama")).toBeInTheDocument();
    expect(screen.getByText("Tekrar İzleyen")).toBeInTheDocument();
    expect(screen.getByText("7,8 ort.")).toBeInTheDocument();
    expect(
      screen.getByText("142 film · 18 dizi · 210 bölüm üzerine kurulu"),
    ).toBeInTheDocument();
    expect(screen.getByText("@glory42 · 2025")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Bu kartı paylaş" }));
    expect(actions.share).toHaveBeenCalledTimes(1);
  });

  it("re-renders persona copy and traits on a language switch without a remount", async () => {
    const slides = buildStory(fullYear());
    await renderSlide(find(slides, "persona"));
    expect(
      screen.getByRole("heading", { name: "Zaman Yolcusu" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1990'lar")).toBeInTheDocument();

    act(() => {
      setActiveLocale("en", { persist: false });
    });

    expect(
      await screen.findByRole("heading", { name: "The Time Traveller" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("You spent the year in the past. It looked better there."),
    ).toBeInTheDocument();
    expect(screen.getByText("1990s")).toBeInTheDocument();
    expect(screen.getByText("Rewatcher")).toBeInTheDocument();
    expect(screen.getByText("7.8 avg")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Share this card" })).toBeInTheDocument();
  });

  it("renders the quiet year card in Turkish for owners and visitors", async () => {
    const slides = buildStory(emptyYear());
    await renderSlide(find(slides, "empty"));
    expect(screen.getByText("Sessiz bir yıl")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Sessiz bir yıl." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("2025 yılında hiçbir şey kaydedilmedi. Ekran hâlâ karanlık."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Film kaydet" })).toBeInTheDocument();
    cleanup();

    await renderSlide(find(slides, "empty"), { isOwner: false, isLoggedIn: false });
    expect(
      screen.getByRole("link", { name: "Günlüğünü başlat" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "İstatistikleri gör" }),
    ).toBeInTheDocument();
  });

  it("renders end credits and actions in Turkish", async () => {
    const slides = buildStory(fullYear());
    await renderSlide(find(slides, "end"));

    expect(screen.getByText("Jenerik")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Bitti." })).toBeInTheDocument();
    expect(screen.getByText("Film")).toBeInTheDocument();
    expect(screen.getByText("Dizi")).toBeInTheDocument();
    expect(screen.getByText("Bölüm")).toBeInTheDocument();
    expect(screen.getByText("Saat")).toBeInTheDocument();
    expect(screen.getByText("Hedef")).toBeInTheDocument();
    expect(screen.getByText("142/100 film")).toBeInTheDocument();
    expect(screen.getByText("2026 yılında görüşürüz.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tam döküm" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Film kaydet" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Yılını paylaş" }));
    expect(actions.share).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Tekrar oynat" }));
    expect(actions.replay).toHaveBeenCalledTimes(1);
    cleanup();

    await renderSlide(find(slides, "end"), { isOwner: false, isLoggedIn: false });
    expect(
      screen.getByRole("link", { name: "Günlüğünü başlat" }),
    ).toBeInTheDocument();
    cleanup();

    await renderSlide(find(slides, "end"), { isOwner: false, isLoggedIn: true });
    expect(screen.getByRole("link", { name: "Profile dön" })).toBeInTheDocument();
  });

  it("uses the partial-year end line in Turkish", async () => {
    const slides = buildStory(fullYear({ isPartialYear: true }));
    await renderSlide(find(slides, "end"));
    expect(
      screen.getByText("Yıl daha bitmedi. Kaydetmeye devam et."),
    ).toBeInTheDocument();
  });
});
