import { describe, expect, it } from "vitest";
import { formatSuggestionReason } from "@/features/social/follow-suggestion-reason";
import { setActiveLocale } from "@/features/locale/locale-runtime";

describe("formatSuggestionReason", () => {
  it("names the title you agree on first", () => {
    expect(formatSuggestionReason({ sharedCount: 6, agreeTitle: "The Thing", followerCount: 0 })).toBe(
      "Agrees on The Thing · 6 titles in common",
    );
    expect(formatSuggestionReason({ sharedCount: 1, agreeTitle: "Heat", followerCount: 0 })).toBe("Agrees on Heat");
  });

  it("counts shared titles, then falls back to popularity", () => {
    expect(formatSuggestionReason({ sharedCount: 6, agreeTitle: null, followerCount: 0 })).toBe("Watched 6 of your titles");
    expect(formatSuggestionReason({ sharedCount: 1, agreeTitle: null, followerCount: 0 })).toBe("Watched one of your titles");
    expect(formatSuggestionReason({ sharedCount: 0, agreeTitle: null, followerCount: 1 })).toBe(
      "Popular on Interis · 1 follower",
    );
    expect(formatSuggestionReason({ sharedCount: 0, agreeTitle: null, followerCount: 0 })).toBe("Active on Interis");
  });

  it("renders the reasons in Turkish", () => {
    setActiveLocale("tr", { persist: false });
    expect(formatSuggestionReason({ sharedCount: 1200, agreeTitle: "The Thing", followerCount: 0 })).toBe(
      "The Thing konusunda hemfikirsiniz · 1.200 ortak başlık",
    );
    expect(formatSuggestionReason({ sharedCount: 1, agreeTitle: null, followerCount: 0 })).toBe(
      "Başlıklarından birini izledi",
    );
    expect(formatSuggestionReason({ sharedCount: 0, agreeTitle: null, followerCount: 2 })).toBe(
      "Interis'te popüler · 2 takipçi",
    );
  });
});
