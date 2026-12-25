import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "../../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { buildStory } from "@/features/year-review/story/build-story";
import { STORY_SOUND_STORAGE_KEY } from "@/features/year-review/story/use-story-audio";
import { StoryPlayer } from "@/features/year-review/story/story-player";
import { StorySlideRenderer } from "@/features/year-review/story/story-slide-renderer";
import { fullYear } from "../year-review-fixtures";

const slides = buildStory(fullYear());

describe("StoryPlayer (Turkish)", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("renders localized slide chrome, controls and audio labels", async () => {
    const onExit = vi.fn();
    renderWithProviders(
      <StoryPlayer
        slides={slides}
        year={2025}
        onExit={onExit}
        renderSlide={(slide, actions) => (
          <StorySlideRenderer
            slide={slide}
            actions={actions}
            username="glory42"
            year={2025}
            isOwner
            isLoggedIn
          />
        )}
      />,
    );

    const stage = await screen.findByTestId("story-stage");
    expect(stage).toHaveAttribute("aria-label", "Yıl özeti hikâyesi");
    expect(stage).toHaveAttribute("aria-roledescription", "kaydırmalı");
    const frame = await screen.findByRole("group");
    expect(frame).toHaveAttribute("aria-label", "Kapak");
    expect(frame).toHaveAttribute("aria-roledescription", "slayt");

    expect(screen.getByRole("tablist", { name: "Özet kartları" })).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(13);
    expect(screen.getByRole("tab", { name: "1. karta git: Kapak" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "5. karta git: Diziler" })).toBeInTheDocument();
    expect(
      screen.getByText("İlerlemek için sağa, geri dönmek için sola dokun"),
    ).toBeInTheDocument();
    expect(screen.getByText("Slayt 1 / 13: Kapak")).toBeInTheDocument();

    expect(screen.getByText("Özet · 2025")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Özet müziğini sessize al" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Oynat" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Özetten çık" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Özet müziğini sessize al" }));
    expect(
      screen.getByRole("button", { name: "Özet müziğinin sesini aç" }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(STORY_SOUND_STORAGE_KEY)).toBe("off");

    fireEvent.click(screen.getByRole("button", { name: "Oynat" }));
    expect(screen.getByText("Slayt 2 / 13: Toplam")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Duraklat" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Duraklat" }));
    expect(screen.getByRole("button", { name: "Oynat" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Özetten çık" }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("re-renders story labels when the language changes while open", async () => {
    renderWithProviders(
      <StoryPlayer
        slides={slides}
        year={2025}
        onExit={vi.fn()}
        renderSlide={(slide) => <div data-testid="slide-content">{slide.id}</div>}
      />,
    );
    expect(
      await screen.findByRole("tab", { name: "5. karta git: Diziler" }),
    ).toBeInTheDocument();

    act(() => {
      setActiveLocale("en", { persist: false });
    });

    expect(
      await screen.findByRole("tab", { name: "Go to card 5: The series" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exit the recap" })).toBeInTheDocument();
  });
});
