import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "../../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { buildStory } from "@/features/year-review/story/build-story";
import { StorySlideRenderer } from "@/features/year-review/story/story-slide-renderer";
import type { StoryActions, StorySlide } from "@/features/year-review/story/story.types";
import { fullYear } from "../year-review-fixtures";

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

const renderSlide = async (slide: StorySlide | undefined, posterPaths: string[] = []) => {
  expect(slide).toBeDefined();
  const result = renderWithProviders(
    <div data-testid="slide-root">
      <StorySlideRenderer
        slide={slide!}
        actions={actions}
        username="glory42"
        year={2025}
        isOwner
        isLoggedIn
        posterPaths={posterPaths}
      />
    </div>,
  );
  await screen.findByTestId("slide-root");
  return result;
};

describe("recap story slides (Turkish)", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the cover with Turkish chrome and screening line", async () => {
    const slides = buildStory(fullYear({ isPartialYear: true }));
    await renderSlide(find(slides, "cover"));

    expect(screen.getByText("Interis sunar")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Karanlıkta bir yıl" })).toBeInTheDocument();
    expect(
      screen.getByText("Glory için özel gösterim · 2025 şimdiye kadar"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Başla" }));
    expect(actions.begin).toHaveBeenCalledTimes(1);
  });

  it("renders the volume with Turkish labels, grouped numbers and comparison", async () => {
    const review = fullYear({
      totals: { ...fullYear().totals, hoursWatched: 24560 },
    });
    const slides = buildStory(review);
    await renderSlide(find(slides, "volume"));

    expect(screen.getByText("Toplam")).toBeInTheDocument();
    expect(screen.getByText("24.560")).toBeInTheDocument();
    expect(screen.getByText("saat")).toBeInTheDocument();
    expect(screen.getByText("1.023,3 gün")).toBeInTheDocument();
    expect(screen.getByText("film")).toBeInTheDocument();
    expect(screen.getByText("dizi")).toBeInTheDocument();
    expect(screen.getByText("bölüm")).toBeInTheDocument();
    expect(screen.getByText("↑ 2024 ile kıyasla %6.040")).toBeInTheDocument();
  });

  it("renders ranked titles, spotlight, genre and director cards in Turkish", async () => {
    const slides = buildStory(fullYear());

    const ranked = await renderSlide(slides.find((slide) => slide.id === "top-films"));
    expect(screen.getByText("İlk beş")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kalan beş." })).toBeInTheDocument();
    expect(
      screen.getByText("Puanına göre sıralandı · 142 film izlendi"),
    ).toBeInTheDocument();
    expect(screen.getByText("10,0")).toBeInTheDocument();
    ranked.unmount();

    await renderSlide(find(slides, "spotlight"));
    expect(screen.getByText("En iyisi")).toBeInTheDocument();
    expect(screen.getByText("10,0")).toBeInTheDocument();
    expect(screen.getByText("/ 10")).toBeInTheDocument();
    expect(screen.getByText("Film")).toBeInTheDocument();
    expect(screen.getByText("2 kayıt")).toBeInTheDocument();
    expect(screen.getByText("“Every frame earns its place.”")).toBeInTheDocument();
    expect(screen.getByText("Yılını yapan o yapım")).toBeInTheDocument();
    cleanup();

    const genreResult = await renderSlide(find(slides, "genre"), ["/one.jpg", "/two.jpg"]);
    expect(screen.getByText("Tür")).toBeInTheDocument();
    expect(
      screen.getByText("İzlediğin her şeyin %25 kadarı."),
    ).toBeInTheDocument();
    expect(screen.getByText("Thriller")).toBeInTheDocument();
    expect(screen.getByText("%14")).toBeInTheDocument();
    expect(genreResult.container.querySelectorAll(".recap-strip img")).toHaveLength(2);
    cleanup();

    await renderSlide(find(slides, "director"));
    expect(screen.getByText("Yönetmen")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Ada Lens" })).toBeInTheDocument();
    expect(screen.getByText("bu yılki film")).toBeInTheDocument();
    expect(screen.getByText("Tek kişilik bir retrospektif.")).toBeInTheDocument();
  });

  it("renders the series card, spoiler spotlight and double bill in Turkish", async () => {
    const slides = buildStory(fullYear());
    const series = slides.find(
      (slide) => slide.kind === "ranked-titles" && slide.scope === "series",
    );
    await renderSlide(series);
    expect(screen.getByText("Diziler")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Ve peş peşe izlediğin dizi." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Puanına göre sıralandı · 18 dizi izlendi"),
    ).toBeInTheDocument();
    cleanup();

    const review = fullYear();
    const spoiler = buildStory({
      ...review,
      topFilm: {
        ...review.topFilm!,
        review: {
          id: "11111111-2222-4333-8444-555555555555",
          excerpt: "",
          containsSpoilers: true,
        },
      },
    });
    await renderSlide(find(spoiler, "spotlight"));
    expect(
      screen.getByText("Spoiler içerir — Interis'te oku →"),
    ).toBeInTheDocument();
    cleanup();

    const doubleBill = buildStory(
      fullYear({
        topDirectors: [{ director: "Ada Lens", count: 2, slug: "ada-lens" }],
      }),
    );
    await renderSlide(find(doubleBill, "director"));
    expect(screen.getByText("İkili gösterim.")).toBeInTheDocument();
  });

  it("renders time machine and rhythm with Turkish months and dates", async () => {
    const slides = buildStory(fullYear());

    await renderSlide(find(slides, "time-machine"));
    expect(screen.getByText("Zaman makinesi")).toBeInTheDocument();
    expect(screen.getByText("1999")).toBeInTheDocument();
    expect(screen.getByText("izleme yaşın")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Sanki 1999 yılındaymış gibi izledin." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Yılının %10 kadarı 1980 öncesi yapıldı."),
    ).toBeInTheDocument();
    expect(screen.getByText("90'lar")).toBeInTheDocument();
    expect(screen.getByText("20'ler")).toBeInTheDocument();
    expect(screen.getByText("1980 öncesi %10")).toBeInTheDocument();
    cleanup();

    const rhythmResult = await renderSlide(find(slides, "rhythm"));
    expect(screen.getByText("Ritim")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Mart senin sezonundu." }),
    ).toBeInTheDocument();
    expect(screen.getByText("6 gün")).toBeInTheDocument();
    expect(screen.getByText("seri")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("10 Mar · film")).toBeInTheDocument();
    expect(screen.getByText("10 Mar – 15 Mar")).toBeInTheDocument();
    const initials = [...rhythmResult.container.querySelectorAll(".recap-months em")].map(
      (node) => node.textContent,
    );
    expect(initials).toEqual(["O", "Ş", "M", "N", "M", "H", "T", "A", "E", "E", "K", "A"]);
  });

  it("renders taste and words in Turkish", async () => {
    const slides = buildStory(fullYear());

    await renderSlide(find(slides, "taste"));
    expect(screen.getByText("Zevk")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Sen yumuşak kalplisin." }),
    ).toBeInTheDocument();
    expect(screen.getByText("7,8")).toBeInTheDocument();
    expect(screen.getByText("7,1")).toBeInTheDocument();
    expect(screen.getByText("sen")).toBeInTheDocument();
    expect(screen.getByText("karşı")).toBeInTheDocument();
    expect(screen.getByText("salon")).toBeInTheDocument();
    expect(screen.getByText("2 başlık 9 veya üzeri puan aldı.")).toBeInTheDocument();
    expect(screen.getByText("En çok tekrar izlenen")).toBeInTheDocument();
    expect(screen.getByText("Comfort Film")).toBeInTheDocument();
    expect(screen.getByText("×4")).toBeInTheDocument();
    cleanup();

    await renderSlide(find(slides, "words"));
    expect(screen.getByText("Sözler")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "31 inceleme yazdın." }),
    ).toBeInTheDocument();
    expect(screen.getByText("“Every frame earns its place.”")).toBeInTheDocument();
    expect(screen.getByText("12 beğeni · Perfect Film üzerine")).toBeInTheDocument();
    expect(screen.getByText("İncelemeyi oku →")).toBeInTheDocument();
    expect(screen.getByText("liste")).toBeInTheDocument();
    expect(screen.getByText("yeni takipçi")).toBeInTheDocument();
    expect(screen.getByText("inceleme")).toBeInTheDocument();
  });
});
