import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import {
  createDiaryEntryResponseSchema,
  diaryEntrySchema,
  filmSchema,
  listDetailSchema,
  localeUpdateResponseSchema,
  meProfileSchema,
  reviewDetailSchema,
} from "@interis/contracts";
import { apiRequest } from "../support/app/http-client";
import { signUpTestUser } from "../support/app/auth-flow";
import { seedTestFilm } from "../support/factories/media.factory";
import { installTmdbFetchMock } from "../support/tmdb-fetch-mock";
import { startTestServer, type RunningTestServer } from "../support/app/test-server";

describe("user-content locale wire contract", () => {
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

  it("matches locale endpoint, diary, review detail and list detail schemas", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "ctuserloc");
    const jsonHeaders = { "content-type": "application/json" };

    const setLocale = await apiRequest(
      baseUrl(),
      "/api/users/me/locale",
      { method: "PUT", headers: jsonHeaders, body: JSON.stringify({ locale: "tr" }) },
      jar,
    );
    expect(setLocale.status).toBe(200);
    const localeBody = await setLocale.json();
    expect(localeUpdateResponseSchema.parse(localeBody)).toEqual({ locale: "tr" });

    const me = await apiRequest(baseUrl(), "/api/users/me", {}, jar);
    expect(meProfileSchema.parse(await me.json()).locale).toBe("tr");

    const film = await seedTestFilm("Contract Locale Film");
    const diaryCreate = await apiRequest(
      baseUrl(),
      "/api/diary?locale=tr",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ tmdbId: film.tmdbId, watchedDate: "2026-08-01", rating: 8 }),
      },
      jar,
    );
    expect(diaryCreate.status).toBe(201);
    const diaryCreateBody = await diaryCreate.json();
    expect(createDiaryEntryResponseSchema.safeParse(diaryCreateBody).success).toBe(true);
    expect(filmSchema.parse((diaryCreateBody as { movie: unknown }).movie).translationFallback).toBe(
      false,
    );

    const diaryList = await apiRequest(baseUrl(), "/api/diary?locale=tr", {}, jar);
    const diaryItems = (await diaryList.json()) as unknown[];
    expect(diaryEntrySchema.safeParse(diaryItems[0]).success).toBe(true);
    expect(diaryItems[0]).toMatchObject({
      movieTitle: "Contract Locale Film (TR)",
      translationFallback: false,
    });

    const reviewCreate = await apiRequest(
      baseUrl(),
      "/api/reviews?locale=tr",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ tmdbId: film.tmdbId, content: "Contract review text" }),
      },
      jar,
    );
    const reviewId = ((await reviewCreate.json()) as { review: { id: string } }).review.id;
    const reviewDetail = await apiRequest(
      baseUrl(),
      `/api/users/${username}/reviews/${reviewId}?locale=tr`,
    );
    const parsedReview = reviewDetailSchema.parse(await reviewDetail.json());
    expect(parsedReview.media).toMatchObject({
      title: "Contract Locale Film (TR)",
      translationFallback: false,
    });

    const listCreate = await apiRequest(
      baseUrl(),
      "/api/lists",
      { method: "POST", headers: jsonHeaders, body: JSON.stringify({ title: "Contract list" }) },
      jar,
    );
    const listId = ((await listCreate.json()) as { id: string }).id;
    await apiRequest(
      baseUrl(),
      `/api/lists/${listId}/items`,
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ tmdbId: film.tmdbId, itemType: "movie" }),
      },
      jar,
    );
    const listDetail = await apiRequest(baseUrl(), `/api/lists/${listId}?locale=tr`, {}, jar);
    const parsedList = listDetailSchema.parse(await listDetail.json());
    expect(parsedList.items[0]).toMatchObject({
      title: "Contract Locale Film (TR)",
      translationFallback: false,
    });
  });
});
