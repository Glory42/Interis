import { describe, expect, it } from "vitest";
import { getProfileSocialLinks } from "@/components/profile/profile-socials";
import type { ProfileSocialPlatform } from "@/types/api";

const displayOf = (platform: ProfileSocialPlatform, url: string): string | undefined =>
  getProfileSocialLinks({ [platform]: url })[0]?.display;

describe("profile social display", () => {
  it("extracts handles from prefixed and alternate profile paths", () => {
    expect(displayOf("linkedin", "https://www.linkedin.com/in/glory42")).toBe("@glory42");
    expect(displayOf("youtube", "https://www.youtube.com/@cinefan")).toBe("@cinefan");
    expect(displayOf("youtube", "https://www.youtube.com/channel/UC123abc")).toBe("@UC123abc");
    expect(displayOf("youtube", "https://www.youtube.com/c/cinefan")).toBe("@cinefan");
    expect(displayOf("facebook", "https://www.facebook.com/people/Cine-Fan/100012345")).toBe(
      "@Cine-Fan",
    );
    expect(displayOf("reddit", "https://www.reddit.com/user/cinefan")).toBe("@cinefan");
    expect(displayOf("steam", "https://steamcommunity.com/id/cinefan")).toBe("@cinefan");
    expect(displayOf("steam", "https://steamcommunity.com/profiles/76561198000000000")).toBe(
      "@76561198000000000",
    );
  });

  it("keeps single-segment discord invites while reading discord user ids", () => {
    expect(displayOf("discord", "https://discord.gg/abc123")).toBe("@abc123");
    expect(displayOf("discord", "https://discord.com/users/123456789")).toBe("@123456789");
  });

  it("handles numeric and non-at-prefixed platforms", () => {
    expect(displayOf("goodreads", "https://www.goodreads.com/user/show/12345")).toBe("12345");
    expect(displayOf("stackoverflow", "https://stackoverflow.com/users/123/cinefan")).toBe("123");
    expect(displayOf("imdb", "https://www.imdb.com/user/ur12345678")).toBe("ur12345678");
  });
});
