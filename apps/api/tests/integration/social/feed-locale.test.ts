import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { seedTestFilm } from "../../support/factories/media.factory";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";

type FeedMovie = { tmdbId: number; title: string; translationFallback: boolean };
type FeedRow = {
  key: string;
  day: string;
  kind: string;
  group?: { movie: FeedMovie; review: { content: string } | null };
  movie?: FeedMovie;
  titles?: FeedMovie[];
};

const waitForActivities = () => new Promise((resolve) => setTimeout(resolve, 250));

describe("feed and profile recent localization", () => {
  let testServer: RunningTestServer | null = null;
  const baseUrl = () => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };
  const tmdb = installTmdbFetchMock(() => new Response("not found", { status: 404 }));

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    await testServer?.close();
    testServer = null;
    tmdb.restore();
  });

  const send = (jar: CookieJar, method: string, path: string, body?: unknown) =>
    apiRequest(
      baseUrl(),
      path,
      {
        method,
        headers: body === undefined ? {} : { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      jar,
    );

  const readRows = async (path: string, jar?: CookieJar): Promise<FeedRow[]> => {
    const response = await apiRequest(baseUrl(), path, {}, jar);
    expect(response.status).toBe(200);
    return (await response.json()) as FeedRow[];
  };

  const readPage = async (path: string, jar: CookieJar) => {
    const response = await apiRequest(baseUrl(), path, {}, jar);
    expect(response.status).toBe(200);
    return (await response.json()) as { rows: FeedRow[]; nextCursor: string | null };
  };

  it("localizes feed movies and title groups while keeping review text and page shape", async () => {
    const actor = await signUpTestUser(baseUrl(), "feedlocact");
    const follower = await signUpTestUser(baseUrl(), "feedlocfan");
    expect(
      (await send(follower.jar, "POST", `/api/social/follow/${actor.username}`)).status,
    ).toBe(200);
    const [translated, missing] = await Promise.all([
      seedTestFilm("Feed Locale Film"),
      seedTestFilm("Feed Missing Film", { translated: false }),
    ]);

    expect(
      (await send(actor.jar, "POST", "/api/diary", {
        tmdbId: translated.tmdbId,
        watchedDate: "2026-07-01",
        rating: 8,
        review: "Feed review stays unchanged",
      })).status,
    ).toBe(201);
    expect(
      (await send(actor.jar, "POST", "/api/diary", {
        tmdbId: missing.tmdbId,
        watchedDate: "2026-07-02",
      })).status,
    ).toBe(201);
    for (const movie of [translated, missing]) {
      expect((await send(actor.jar, "PUT", `/api/interactions/${movie.tmdbId}`, { liked: true })).status).toBe(200);
    }
    await waitForActivities();

    const trPage = await readPage("/api/social/feed/grouped?limit=20&locale=tr", follower.jar);
    const groups = trPage.rows.flatMap((row) => (row.kind === "title" && row.group ? [row.group] : []));
    expect(groups.find((group) => group.movie.tmdbId === translated.tmdbId)).toMatchObject({
      movie: { title: "Feed Locale Film (TR)", translationFallback: false },
      review: { content: "Feed review stays unchanged" },
    });
    expect(groups.find((group) => group.movie.tmdbId === missing.tmdbId)).toMatchObject({
      movie: { title: "Feed Missing Film", translationFallback: true },
    });
    const folded = trPage.rows.find((row) => row.kind === "titles");
    if (folded?.titles) {
      expect(folded.titles.find((movie) => movie.tmdbId === translated.tmdbId)).toMatchObject({
        title: "Feed Locale Film (TR)",
        translationFallback: false,
      });
      expect(folded.titles.find((movie) => movie.tmdbId === missing.tmdbId)).toMatchObject({
        title: "Feed Missing Film",
        translationFallback: true,
      });
    }

    const enPage = await readPage("/api/social/feed/grouped?limit=20", follower.jar);
    expect(enPage.rows.map((row) => row.key)).toEqual(trPage.rows.map((row) => row.key));
    expect(enPage.nextCursor).toBe(trPage.nextCursor);
    const enGroup = enPage.rows.find(
      (row) => row.kind === "title" && row.group?.movie.tmdbId === translated.tmdbId,
    );
    expect(enGroup?.group?.movie.title).toBe("Feed Locale Film");

    const actorRecent = await readRows(
      `/api/users/${actor.username}/recent/grouped?locale=tr`,
    );
    const actorGroup = actorRecent.find(
      (row) => row.kind === "title" && row.group?.movie.tmdbId === translated.tmdbId,
    );
    expect(actorGroup?.group?.movie).toMatchObject({
      title: "Feed Locale Film (TR)",
      translationFallback: false,
    });

    const profileRecent = await readRows(`/api/users/${actor.username}/recent?locale=tr`);
    const feedItemWithMovie = profileRecent.find(
      (row) => row.movie?.tmdbId === translated.tmdbId,
    );
    expect(feedItemWithMovie?.movie).toMatchObject({
      title: "Feed Locale Film (TR)",
      translationFallback: false,
    });

    const rows = await db
      .select({ id: mediaTranslations.id })
      .from(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, "movie"),
          eq(mediaTranslations.tmdbId, missing.tmdbId),
        ),
      );
    expect(rows).toHaveLength(0);
  });
});
