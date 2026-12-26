import { describe, expect, it } from "bun:test";
import { storyAvatarInitial } from "../../../src/infrastructure/share-cards/cards/recap-story-card";

describe("recap story card avatar initial", () => {
  it("uppercases the English fallback initial instead of using the label helper", () => {
    expect(storyAvatarInitial("glory42", "en")).toBe("G");
    expect(storyAvatarInitial("  ana", "en")).toBe("A");
    expect(storyAvatarInitial("", "en")).toBe("?");
  });

  it("uses Turkish casing for dotted and dotless i", () => {
    expect(storyAvatarInitial("irmak", "tr")).toBe("İ");
    expect(storyAvatarInitial("ırmak", "tr")).toBe("I");
  });
});
