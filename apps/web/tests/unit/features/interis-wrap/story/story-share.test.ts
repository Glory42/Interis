import { describe, expect, it } from "vitest";
import { storyCardUrl } from "../../../../../src/features/interis-wrap/story/story-share";

describe("storyCardUrl", () => {
  it("uses the 1080×1920 story card URL with an optional card theme", () => {
    expect(storyCardUrl("glory42", 2025)).toMatch(
      /\/api\/public\/og\/recap-story\/glory42\/2025\.jpg$/,
    );
    expect(storyCardUrl("glory42", 2025, "null-log")).toMatch(
      /\/api\/public\/og\/recap-story\/glory42\/2025\.jpg\?theme=null-log$/,
    );
  });
});
