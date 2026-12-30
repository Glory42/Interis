import { renderHook, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RecapShareButton } from "@/features/interis-wrap/components/RecapShareButton";
import { usePrefetchStoryCard } from "@/features/interis-wrap/hooks/usePrefetchStoryCard";
import { storyCardUrl } from "@/features/interis-wrap/story/story-share";
import { i18n } from "@/features/locale/i18n";
import { renderWithProviders } from "../../../../support/render/render-with-providers";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
);

const stubImage = (): string[] => {
  const sources: string[] = [];
  class FakeImage {
    decoding = "";
    fetchPriority = "";
    onerror: (() => void) | null = null;
    set src(value: string) {
      sources.push(value);
    }
  }
  vi.stubGlobal("Image", FakeImage);
  return sources;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("usePrefetchStoryCard", () => {
  it("prefetches the selected theme card on mount", () => {
    const sources = stubImage();
    renderHook(() => usePrefetchStoryCard("hook-mount-user", 2025, "null-log"), { wrapper });

    expect(sources).toEqual([storyCardUrl("hook-mount-user", 2025, "null-log")]);
  });

  it("prefetches again when the theme changes", () => {
    const sources = stubImage();
    const { rerender } = renderHook(
      ({ theme }) => usePrefetchStoryCard("hook-deps-user", 2025, theme),
      { wrapper, initialProps: { theme: "null-log" } },
    );
    rerender({ theme: "nitrate" });

    expect(sources).toEqual([
      storyCardUrl("hook-deps-user", 2025, "null-log"),
      storyCardUrl("hook-deps-user", 2025, "nitrate"),
    ]);
  });

  it("skips prefetching when disabled or without a theme", () => {
    const sources = stubImage();
    renderHook(() => usePrefetchStoryCard("hook-disabled-user", 2025, "null-log", false), { wrapper });
    renderHook(() => usePrefetchStoryCard("hook-no-theme-user", 2025, null), { wrapper });

    expect(sources).toEqual([]);
  });

  it("starts the prefetch when the wrap share button mounts", async () => {
    const sources = stubImage();
    renderWithProviders(
      <RecapShareButton username="hook-wire-user" year={2027} title="Test Wrap" personaId="curator" />,
    );

    await waitFor(() =>
      expect(
        sources.some((src) =>
          src.includes("/api/public/og/recap-story/hook-wire-user/2027.jpg?rev="),
        ),
      ).toBe(true),
    );
  });
});
