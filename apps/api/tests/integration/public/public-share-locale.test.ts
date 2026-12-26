import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import { seedTestFilm, seedTestSeries } from "../../support/factories/media.factory";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";

type MetaJson = {
  kind: string;
  title: string;
  description: string;
  image: string | null;
  path: string;
};

const META_CACHE = "public, max-age=300, s-maxage=3600";

describe("localized share meta and cards", () => {
  let testServer: RunningTestServer | null = null;
  const baseUrl = () => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    await testServer?.close();
    testServer = null;
  });

  const createReview = async (jar: Parameters<typeof apiRequest>[3], tmdbId: number) => {
    const response = await apiRequest(
      baseUrl(),
      "/api/reviews",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          tmdbId,
          content: "The butler did it.",
          containsSpoilers: true,
        }),
      },
      jar,
    );
    expect(response.status).toBe(201);
    const body = (await response.json()) as { review: { id: string } };
    return body.review.id;
  };

  const createList = async (jar: Parameters<typeof apiRequest>[3]) => {
    const response = await apiRequest(
      baseUrl(),
      "/api/lists",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: "Locale List", isPublic: true }),
      },
      jar,
    );
    expect(response.status).toBe(201);
    return ((await response.json()) as { id: string }).id;
  };

  const getMeta = async (path: string) => {
    const response = await apiRequest(baseUrl(), path);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe(META_CACHE);
    return (await response.json()) as MetaJson;
  };

  it("localizes meta with ?locale=tr while keeping English URLs and copy unchanged", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "shloc");
    const film = await seedTestFilm("Locale Share Film");
    const series = await seedTestSeries("Locale Share Series");
    const reviewId = await createReview(jar, film.tmdbId);
    const listId = await createList(jar);
    const item = await apiRequest(
      baseUrl(),
      `/api/lists/${listId}/items`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tmdbId: film.tmdbId, itemType: "movie" }),
      },
      jar,
    );
    expect(item.status).toBe(201);

    const enReview = await getMeta(`/api/public/meta/review/${username}/${reviewId}`);
    expect(enReview).toMatchObject({
      kind: "review",
      title: `${username}'s review of Locale Share Film`,
      description: "Contains spoilers for Locale Share Film. Read on Interis.",
      path: `/reviews/${username}/${reviewId}`,
    });
    expect(enReview.image).toMatch(
      new RegExp(`^/api/public/og/review/${reviewId}\\.jpg\\?v=[0-9a-z]+$`),
    );

    const trReview = await getMeta(`/api/public/meta/review/${username}/${reviewId}?locale=tr`);
    expect(trReview).toMatchObject({
      kind: "review",
      title: `${username} adlı kullanıcının Locale Share Film (TR) incelemesi`,
      description: "Locale Share Film (TR) için spoiler içerir. Interis'te okuyun.",
    });
    expect(trReview.image).toMatch(
      new RegExp(`^/api/public/og/review/${reviewId}\\.jpg\\?v=[0-9a-z]+&locale=tr$`),
    );

    const enProfile = await getMeta(`/api/public/meta/profile/${username}`);
    expect(enProfile).toMatchObject({
      title: `${username} (@${username})`,
      description: `${username}'s movie and TV journal on Interis.`,
      image: `/api/public/og/profile/${username}.jpg`,
    });
    const trProfile = await getMeta(`/api/public/meta/profile/${username}?locale=tr`);
    expect(trProfile).toMatchObject({
      title: `${username} (@${username})`,
      description: `${username} adlı kişinin Interis'teki film ve dizi günlüğü.`,
      image: `/api/public/og/profile/${username}.jpg?locale=tr`,
    });

    const enList = await getMeta(`/api/public/meta/list/${listId}`);
    expect(enList).toMatchObject({
      title: `Locale List · a list by ${username}`,
      description: `1 title curated by ${username} on Interis.`,
    });
    const trList = await getMeta(`/api/public/meta/list/${listId}?locale=tr`);
    expect(trList).toMatchObject({
      title: `Locale List · ${username} listesi`,
      description: `${username} tarafından Interis'te seçilen 1 başlık.`,
      image: `/api/public/og/list/${listId}.jpg?v=${trList.image?.split("v=")[1]?.split("&")[0]}&locale=tr`,
    });

    const enFilm = await getMeta(`/api/public/meta/movie/${film.tmdbId}`);
    expect(enFilm).toMatchObject({
      title: "Locale Share Film",
      description: "Locale Share Film on Interis.",
      image: `/api/public/og/movie/${film.tmdbId}.jpg`,
    });
    const trFilm = await getMeta(`/api/public/meta/movie/${film.tmdbId}?locale=tr`);
    expect(trFilm).toMatchObject({
      title: "Locale Share Film (TR)",
      description: "Interis'te Locale Share Film (TR).",
      image: `/api/public/og/movie/${film.tmdbId}.jpg?locale=tr`,
    });
    expect(await getMeta(`/api/public/meta/movie/${film.tmdbId}?locale=de`)).toEqual(enFilm);

    const enSeason = await getMeta(`/api/public/meta/serial/${series.tmdbId}/season/1`);
    expect(enSeason).toMatchObject({
      title: "Locale Share Series · Season 1",
      description: "Locale Share Series on Interis.",
    });
    const trSeason = await getMeta(`/api/public/meta/serial/${series.tmdbId}/season/1?locale=tr`);
    expect(trSeason).toMatchObject({
      title: "Locale Share Series (TR) · Sezon 1",
      description: "Interis'te Locale Share Series (TR).",
      image: `/api/public/og/serial/${series.tmdbId}.jpg?locale=tr`,
    });
  });

  it("caches English and Turkish cards separately and keeps locale on legacy png redirects", async () => {
    const { username } = await signUpTestUser(baseUrl(), "shcardloc");
    const film = await seedTestFilm("Legacy Locale Film");

    const fetchCard = async (path: string) => {
      const response = await apiRequest(baseUrl(), path);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/jpeg");
      expect(response.headers.get("cache-control")).toBe("public, max-age=3600, s-maxage=21600");
      const bytes = Buffer.from(await response.arrayBuffer());
      expect(bytes.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]));
      return bytes;
    };

    const englishFirst = await fetchCard(`/api/public/og/profile/${username}.jpg`);
    const turkish = await fetchCard(`/api/public/og/profile/${username}.jpg?locale=tr`);
    const englishAgain = await fetchCard(`/api/public/og/profile/${username}.jpg`);
    expect(englishFirst.equals(turkish)).toBe(false);
    expect(englishAgain.equals(englishFirst)).toBe(true);

    const legacy = await apiRequest(
      baseUrl(),
      `/api/public/og/movie/${film.tmdbId}.png?locale=tr`,
      { redirect: "manual" },
    );
    expect(legacy.status).toBe(301);
    expect(legacy.headers.get("location")).toBe(
      `/api/public/og/movie/${film.tmdbId}.jpg?locale=tr`,
    );
  });
});
