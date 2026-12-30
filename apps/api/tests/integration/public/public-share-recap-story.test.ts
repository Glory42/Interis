import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { WATCH_LOG_MEDIA, watchLogClient } from "../../support/factories/watch-log.factory";
import { PublicCardService } from "../../../src/modules/public/services/public-card.service";

const [FILM] = WATCH_LOG_MEDIA as [(typeof WATCH_LOG_MEDIA)[0]];

describe("Recap story card (/api/public/og/recap-story)", () => {
  let testServer: RunningTestServer | null = null;
  const baseUrl = () => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };
  const films = watchLogClient(baseUrl, FILM);

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    await testServer?.close();
    testServer = null;
  });

  it("renders a 1080×1920 story card for a full year with a persona", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "storycard");
    const film = await FILM.seed("Story Card Film");
    for (let day = 1; day <= 10; day += 1) {
      await films.logId(jar, film.tmdbId, `2025-01-${String(day).padStart(2, "0")}`);
    }

    const response = await apiRequest(baseUrl(), `/api/public/og/recap-story/${username}/2025.jpg`);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    expect(response.headers.get("cache-control")).toBe("public, max-age=3600, s-maxage=21600");
    const bytes = Buffer.from(await response.arrayBuffer());
    expect(bytes.length).toBeGreaterThan(1000);
    expect([...bytes.slice(0, 3)]).toEqual([0xff, 0xd8, 0xff]);

    const tr = await apiRequest(
      baseUrl(),
      `/api/public/og/recap-story/${username}/2025.jpg?locale=tr`,
    );
    expect(tr.status).toBe(200);
    expect(tr.headers.get("content-type")).toBe("image/jpeg");
    const trBytes = Buffer.from(await tr.arrayBuffer());
    expect(trBytes.length).toBeGreaterThan(1000);
    expect(trBytes.equals(bytes)).toBe(false);

    const themed = await apiRequest(
      baseUrl(),
      `/api/public/og/recap-story/${username}/2025.jpg?theme=null-log`,
    );
    expect(themed.status).toBe(200);
    expect(themed.headers.get("content-type")).toBe("image/jpeg");
    const themedBytes = Buffer.from(await themed.arrayBuffer());
    expect(themedBytes.length).toBeGreaterThan(1000);
    expect(themedBytes.equals(bytes)).toBe(false);

    const wrap = await apiRequest(
      baseUrl(),
      `/api/public/og/recap-story/${username}/2025.jpg?theme=wrap`,
    );
    expect(wrap.status).toBe(200);
    expect(wrap.headers.get("content-type")).toBe("image/jpeg");

    const unknownTheme = await apiRequest(
      baseUrl(),
      `/api/public/og/recap-story/${username}/2025.jpg?theme=not-a-theme`,
    );
    expect(unknownTheme.status).toBe(200);
    expect(unknownTheme.headers.get("content-type")).toBe("image/jpeg");
    const unknownThemeBytes = Buffer.from(await unknownTheme.arrayBuffer());
    expect(unknownThemeBytes.equals(bytes)).toBe(true);
  });

  it("renders a thin-year fallback persona card", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "storythin");
    const film = await FILM.seed("Story Thin Film");
    for (let day = 1; day <= 3; day += 1) {
      await films.logId(jar, film.tmdbId, `2025-02-0${day}`);
    }

    const response = await apiRequest(baseUrl(), `/api/public/og/recap-story/${username}/2025.jpg`);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    const bytes = Buffer.from(await response.arrayBuffer());
    expect(bytes.length).toBeGreaterThan(1000);
    expect([...bytes.slice(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  });

  it("renders a fallback card for a year without a persona and 404s for unknown users", async () => {
    const { username } = await signUpTestUser(baseUrl(), "storyempt");

    const empty = await apiRequest(baseUrl(), `/api/public/og/recap-story/${username}/2025.jpg`);
    expect(empty.status).toBe(200);
    expect(empty.headers.get("content-type")).toBe("image/jpeg");
    const bytes = Buffer.from(await empty.arrayBuffer());
    expect(bytes.length).toBeGreaterThan(1000);
    expect([...bytes.slice(0, 3)]).toEqual([0xff, 0xd8, 0xff]);

    const missing = await apiRequest(
      baseUrl(),
      "/api/public/og/recap-story/no-such-story-user/2025.jpg",
    );
    expect(missing.status).toBe(404);
  });

  it("returns an uncached cross-origin fallback when rendering fails", async () => {
    const originalRender = PublicCardService.render;
    PublicCardService.render = async () => {
      throw new Error("render failed");
    };
    try {
      const response = await apiRequest(
        baseUrl(),
        "/api/public/og/recap-story/fallback-card-user/2025.jpg",
        { redirect: "manual" },
      );
      expect(response.status).toBe(302);
      expect(response.headers.get("location")).toEndWith("/og-image.png");
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("cross-origin-resource-policy")).toBe("cross-origin");
    } finally {
      PublicCardService.render = originalRender;
    }
  });
});
