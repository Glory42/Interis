import { describe, expect, it } from "bun:test";
import {
  buildUpdatedSocials,
  normalizeSocialValue,
} from "../../../src/modules/users/helpers/social-links.helper";

describe("social links helper", () => {
  it("turns handles into canonical profile URLs", () => {
    expect(normalizeSocialValue("instagram", "@cine.fan")).toBe("https://www.instagram.com/cine.fan");
    expect(normalizeSocialValue("x", "cinefan")).toBe("https://x.com/cinefan");
    expect(normalizeSocialValue("threads", "@cinefan")).toBe("https://www.threads.com/@cinefan");
    expect(normalizeSocialValue("bluesky", "cinefan.bsky.social")).toBe(
      "https://bsky.app/profile/cinefan.bsky.social",
    );
    expect(normalizeSocialValue("mastodon", "@cinefan@mastodon.social")).toBe(
      "https://mastodon.social/@cinefan",
    );
    expect(normalizeSocialValue("tumblr", "cinefan")).toBe("https://cinefan.tumblr.com");
    expect(normalizeSocialValue("goodreads", "12345")).toBe(
      "https://www.goodreads.com/user/show/12345",
    );
    expect(normalizeSocialValue("letterboxd", "cinefan")).toBe("https://letterboxd.com/cinefan");
    expect(normalizeSocialValue("youtube", "@cinefan")).toBe("https://www.youtube.com/@cinefan");
    expect(normalizeSocialValue("tiktok", "@cine.fan")).toBe("https://www.tiktok.com/@cine.fan");
    expect(normalizeSocialValue("github", "glory42")).toBe("https://github.com/glory42");
  });

  it("normalizes profile links and websites", () => {
    expect(normalizeSocialValue("x", "https://twitter.com/cinefan/")).toBe("https://x.com/cinefan");
    expect(normalizeSocialValue("instagram", "instagram.com/cinefan")).toBe("https://www.instagram.com/cinefan");
    expect(normalizeSocialValue("letterboxd", "https://www.letterboxd.com/cinefan")).toBe(
      "https://letterboxd.com/cinefan",
    );
    expect(normalizeSocialValue("website", "example.com/portfolio")).toBe("https://example.com/portfolio");
    expect(normalizeSocialValue("website", "http://example.com")).toBe("http://example.com");
  });

  it("treats blank values as cleared", () => {
    expect(normalizeSocialValue("instagram", "   ")).toBeNull();
  });

  it("rejects malformed values and mismatched platforms", () => {
    expect(() => normalizeSocialValue("instagram", "not a handle!")).toThrow();
    expect(() => normalizeSocialValue("instagram", "https://example.com/cinefan")).toThrow();
    expect(() => normalizeSocialValue("x", "https://x.com/")).toThrow();
    expect(() => normalizeSocialValue("discord", "cinefan")).toThrow();
    expect(() => normalizeSocialValue("website", "javascript:alert(1)")).toThrow();
    expect(() => normalizeSocialValue("website", "https://user:pass@example.com")).toThrow();
  });

  it("merges patches without touching omitted platforms and clears blanks", () => {
    const existing = {
      instagram: "https://www.instagram.com/cinefan",
      x: "https://x.com/cinefan",
    };

    expect(
      buildUpdatedSocials(existing, {
        website: "example.com",
        instagram: "",
      }),
    ).toEqual({
      website: "https://example.com",
      x: "https://x.com/cinefan",
    });
  });
});
