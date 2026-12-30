import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { storyCardUrl } from "@/features/interis-wrap/story/story-share";

describe("storyCardUrl (Turkish)", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  afterEach(() => {
    setActiveLocale("en", { persist: false });
  });

  it("includes the active locale and optional card theme", () => {
    expect(storyCardUrl("glory42", 2025)).toMatch(
      /\/api\/public\/og\/recap-story\/glory42\/2025\.jpg\?locale=tr&rev=\d+$/,
    );
    expect(storyCardUrl("glory42", 2026, "null-log")).toMatch(
      /\/api\/public\/og\/recap-story\/glory42\/2026\.jpg\?locale=tr&rev=\d+&theme=null-log$/,
    );
  });
});
