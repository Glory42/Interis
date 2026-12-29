import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildStory } from "../../../../../src/features/interis-wrap/story/build-story";
import { StoryPlayer } from "../../../../../src/features/interis-wrap/story/story-player";
import { STORY_SOUND_STORAGE_KEY } from "../../../../../src/features/interis-wrap/story/use-story-audio";
import { fullYear } from "../interis-wrap-fixtures";

const slides = buildStory(fullYear());

const renderPlayer = (props: Partial<Parameters<typeof StoryPlayer>[0]> = {}) => {
  const onExit = vi.fn();
  const onSlideChange = vi.fn();
  render(
    <StoryPlayer
      slides={slides}
      year={2025}
      onExit={onExit}
      onSlideChange={onSlideChange}
      renderSlide={(slide) => <div data-testid="slide-content">{slide.id}</div>}
      {...props}
    />,
  );
  return { onExit, onSlideChange };
};

const current = () => screen.getByTestId("slide-content").textContent;

describe("StoryPlayer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window.localStorage.clear();
  });

  it("starts on the cover and auto-advances after the first move", () => {
    renderPlayer();
    expect(current()).toBe("cover");

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(current()).toBe("volume");

    act(() => vi.advanceTimersByTime(8100));
    expect(current()).toBe("top-films");
  });

  it("mutes the soundtrack and remembers the choice", () => {
    window.localStorage.clear();
    renderPlayer();

    fireEvent.click(screen.getByRole("button", { name: "Mute the Interis Wrap music" }));
    expect(screen.getByRole("button", { name: "Unmute the Interis Wrap music" })).toBeTruthy();
    expect(window.localStorage.getItem(STORY_SOUND_STORAGE_KEY)).toBe("off");
  });

  it("auto-advances after the cover Begin action", () => {
    render(
      <StoryPlayer
        slides={slides}
        year={2025}
        onExit={vi.fn()}
        renderSlide={(slide, actions) =>
          slide.kind === "cover" ? (
            <button type="button" onClick={actions.begin}>
              Begin
            </button>
          ) : (
            <div data-testid="slide-content">{slide.id}</div>
          )
        }
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Begin" }));
    expect(current()).toBe("volume");
    act(() => vi.advanceTimersByTime(8100));
    expect(current()).toBe("top-films");
  });

  it("pauses and resumes the clock", () => {
    renderPlayer();
    fireEvent.keyDown(window, { key: "ArrowRight" });

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    act(() => vi.advanceTimersByTime(9000));
    expect(current()).toBe("volume");

    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    act(() => vi.advanceTimersByTime(8100));
    expect(current()).toBe("top-films");
  });

  it("stays manual when reduced motion is requested", () => {
    renderPlayer({ reducedMotion: true });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    act(() => vi.advanceTimersByTime(9000));
    expect(current()).toBe("volume");
  });

  it("opens the slide named in the deep link", () => {
    renderPlayer({ initialSlideId: "words" });
    expect(current()).toBe("words");
  });

  it("jumps from a progress segment", () => {
    renderPlayer();
    fireEvent.click(screen.getByRole("tab", { name: "Go to card 5: The series" }));
    expect(current()).toBe("top-series");
  });

  it("navigates from the tap zones", () => {
    renderPlayer();
    const deck = screen.getByTestId("story-deck");
    vi.spyOn(deck, "getBoundingClientRect").mockReturnValue({
      left: 0,
      width: 300,
      top: 0,
      height: 600,
      right: 300,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.click(deck, { clientX: 290 });
    expect(current()).toBe("volume");

    fireEvent.click(deck, { clientX: 10 });
    expect(current()).toBe("cover");
  });

  it("supports arrow keys and Escape", () => {
    const { onExit } = renderPlayer();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(current()).toBe("volume");

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(current()).toBe("cover");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("reports the current slide to the route", () => {
    const { onSlideChange } = renderPlayer();
    expect(onSlideChange).toHaveBeenLastCalledWith(expect.objectContaining({ id: "cover" }));

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(onSlideChange).toHaveBeenLastCalledWith(expect.objectContaining({ id: "volume" }));
  });

  it("steps through the transport and replays from the last card", () => {
    renderPlayer();

    const stage = screen.getByTestId("story-stage");
    expect(stage).toHaveAttribute("data-slide-id", "cover");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(current()).toBe("volume");
    expect(stage).toHaveAttribute("data-slide-id", "volume");

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(current()).toBe("cover");

    fireEvent.click(screen.getByRole("tab", { name: "Go to card 13: End credits" }));
    expect(current()).toBe("end");
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Replay Interis Wrap" }));
    expect(current()).toBe("cover");
  });

  it("closes from the first card's back button", () => {
    const { onExit } = renderPlayer();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("toggles playback with Space unless a control is focused", () => {
    renderPlayer();
    fireEvent.keyDown(window, { key: "ArrowRight" });

    const pauseButton = screen.getByRole("button", { name: "Pause" });
    pauseButton.focus();
    fireEvent.keyDown(pauseButton, { key: " " });
    expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy();

    pauseButton.blur();
    fireEvent.keyDown(window, { key: " " });
    expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
    fireEvent.keyDown(window, { key: " " });
    expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy();
  });

  it("advances once on a swipe and ignores the synthetic click", () => {
    renderPlayer();
    const deck = screen.getByTestId("story-deck");
    vi.spyOn(deck, "getBoundingClientRect").mockReturnValue({
      left: 0,
      width: 300,
      top: 0,
      height: 600,
      right: 300,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(deck, { clientX: 260, clientY: 300 });
    fireEvent.pointerUp(deck, { clientX: 120, clientY: 305 });
    fireEvent.click(deck, { clientX: 120 });
    expect(current()).toBe("volume");
  });

  it("lets media links inside a slide open without advancing", () => {
    renderPlayer({
      renderSlide: (slide) =>
        slide.id === "cover" ? (
          <a href="/movies/3" onClick={(event) => event.preventDefault()}>
            Perfect Film
          </a>
        ) : (
          <div data-testid="slide-content">{slide.id}</div>
        ),
    });

    fireEvent.click(screen.getByRole("link", { name: "Perfect Film" }));
    expect(screen.queryByTestId("slide-content")).toBeNull();
  });
});
