import { afterEach, describe, expect, it, vi } from "vitest";
import {
  prefetchStoryCard,
  storyCardUrl,
} from "../../../../../src/features/interis-wrap/story/story-share";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("storyCardUrl", () => {
  it("uses the 1080×1920 story card URL with an optional card theme", () => {
    expect(storyCardUrl("glory42", 2025)).toMatch(
      /\/api\/public\/og\/recap-story\/glory42\/2025\.jpg\?rev=\d+$/,
    );
    expect(storyCardUrl("glory42", 2025, "null-log")).toMatch(
      /\/api\/public\/og\/recap-story\/glory42\/2025\.jpg\?rev=\d+&theme=null-log$/,
    );
  });

  it("prefetches the exact share card URL once into the browser cache", () => {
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

    prefetchStoryCard("prefetch-test", 2025, "null-log");
    prefetchStoryCard("prefetch-test", 2025, "null-log");

    expect(sources).toEqual([storyCardUrl("prefetch-test", 2025, "null-log")]);
  });
});
