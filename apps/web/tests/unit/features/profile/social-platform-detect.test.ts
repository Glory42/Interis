import { describe, expect, it } from "vitest";
import { detectSocialPlatformFromLink } from "@/features/profile/social-platform-detect";

describe("detectSocialPlatformFromLink", () => {
  it("detects well-known profile links, with or without a scheme or www", () => {
    expect(detectSocialPlatformFromLink("https://www.instagram.com/cine.fan")).toEqual({
      ok: true,
      platform: "instagram",
      url: "https://www.instagram.com/cine.fan",
    });
    expect(detectSocialPlatformFromLink("x.com/cinefan")).toEqual({
      ok: true,
      platform: "x",
      url: "https://x.com/cinefan",
    });
    expect(detectSocialPlatformFromLink("https://twitter.com/cinefan")).toEqual({
      ok: true,
      platform: "x",
      url: "https://twitter.com/cinefan",
    });
    expect(detectSocialPlatformFromLink("https://github.com/cinefan")).toEqual({
      ok: true,
      platform: "github",
      url: "https://github.com/cinefan",
    });
    expect(detectSocialPlatformFromLink("https://bsky.app/profile/cinefan.bsky.social")).toEqual({
      ok: true,
      platform: "bluesky",
      url: "https://bsky.app/profile/cinefan.bsky.social",
    });
  });

  it("detects subdomains and alternate platform hosts", () => {
    expect(detectSocialPlatformFromLink("https://m.youtube.com/@cinefan")).toMatchObject({
      ok: true,
      platform: "youtube",
    });
    expect(detectSocialPlatformFromLink("https://discord.gg/abc123")).toMatchObject({
      ok: true,
      platform: "discord",
    });
    expect(detectSocialPlatformFromLink("https://wa.me/15551234567")).toMatchObject({
      ok: true,
      platform: "whatsapp",
    });
  });

  it("rejects a platform homepage with no profile path", () => {
    const result = detectSocialPlatformFromLink("https://instagram.com/");
    expect(result).toMatchObject({ ok: false });
    if (!result.ok) {
      expect(result.message).toContain("full profile link");
    }
  });

  it("maps unrecognized /@handle links to Mastodon and other links to the website", () => {
    expect(detectSocialPlatformFromLink("https://fosstodon.org/@cinefan")).toMatchObject({
      ok: true,
      platform: "mastodon",
    });
    expect(detectSocialPlatformFromLink("https://my-site.dev")).toEqual({
      ok: true,
      platform: "website",
      url: "https://my-site.dev/",
    });
    expect(detectSocialPlatformFromLink("my-site.dev/about")).toMatchObject({
      ok: true,
      platform: "website",
    });
  });

  it("rejects non-links, embedded credentials and non-http schemes", () => {
    expect(detectSocialPlatformFromLink("")).toMatchObject({ ok: false });
    expect(detectSocialPlatformFromLink("@cinefan")).toMatchObject({ ok: false });
    expect(detectSocialPlatformFromLink("mailto:cine@example.com")).toMatchObject({ ok: false });
    expect(detectSocialPlatformFromLink("javascript:alert(1)")).toMatchObject({ ok: false });
    expect(
      detectSocialPlatformFromLink("https://user:pass@instagram.com/cine.fan"),
    ).toMatchObject({ ok: false });
  });
});
