import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import {
  accountSessionsResponseSchema,
  confirmUploadInputSchema,
  createDiaryEntryResponseSchema,
  errorEnvelopeSchema,
  filmArchiveResponseSchema,
  filmDetailResponseSchema,
  groupedFeedPageSchema,
  listBaseSchema,
  listDetailSchema,
  listSummarySchema,
  likedListSchema,
  mediaInteractionStateSchema,
  meProfileSchema,
  nativeTokenResponseSchema,
  notificationPageSchema,
  publicProfileSchema,
  requestUploadInputSchema,
  reviewDetailSchema,
  reviewRecordResponseSchema,
  seriesArchiveResponseSchema,
  seriesDetailResponseSchema,
  unifiedSearchResultSchema,
  unreadCountSchema,
  upNextResponseSchema,
  yearReviewSchema,
  type ErrorEnvelope,
} from "@interis/contracts";
import { apiRequest } from "../support/app/http-client";
import { signUpTestUser } from "../support/app/auth-flow";
import { buildAuthCredentials } from "../support/factories/auth.factory";
import { seedTestFilm, seedTestSeries } from "../support/factories/media.factory";
import { startTestServer, type RunningTestServer } from "../support/app/test-server";

const jsonHeaders = { "content-type": "application/json" };
const postJson = (baseUrl: string, path: string, body: unknown, headers: Record<string, string> = {}) =>
  apiRequest(baseUrl, path, {
    method: "POST",
    headers: { ...jsonHeaders, ...headers },
    body: JSON.stringify(body),
  });

describe("app API contract", () => {
  let testServer: RunningTestServer | null = null;

  const baseUrl = (): string => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    if (!testServer) return;
    await testServer.close();
    testServer = null;
  });

  it("uses the shared error envelope for validation and auth failures", async () => {
    const notFound = await apiRequest(baseUrl(), "/api/movies/999999999");
    expect(notFound.status).toBe(404);
    expect(errorEnvelopeSchema.safeParse(await notFound.json()).success).toBe(true);

    const unauthorized = await apiRequest(baseUrl(), "/api/users/me");
    expect(unauthorized.status).toBe(401);
    const body = (await unauthorized.json()) as ErrorEnvelope;
    expect(errorEnvelopeSchema.safeParse(body).success).toBe(true);
  });

  it("matches auth token and account session schemas", async () => {
    const credentials = buildAuthCredentials("ctauth");
    const signUp = await postJson(baseUrl(), "/api/auth/token/sign-up/email", credentials);
    expect(signUp.status).toBe(201);
    const tokenBody = await signUp.json();
    expect(nativeTokenResponseSchema.safeParse(tokenBody).success).toBe(true);

    const parsed = nativeTokenResponseSchema.parse(tokenBody);
    const headers = { authorization: `Bearer ${parsed.accessToken}` };

    const sessions = await apiRequest(baseUrl(), "/api/auth/sessions", { headers });
    expect(sessions.status).toBe(200);
    expect(accountSessionsResponseSchema.safeParse(await sessions.json()).success).toBe(true);

    const me = await apiRequest(baseUrl(), "/api/users/me", { headers });
    expect(me.status).toBe(200);
    const meBody = await me.json();
    expect(meProfileSchema.safeParse(meBody).success).toBe(true);

    const profile = await apiRequest(baseUrl(), `/api/users/${credentials.username}`);
    expect(profile.status).toBe(200);
    expect(publicProfileSchema.safeParse(await profile.json()).success).toBe(true);
  });

  it("matches public profile and Film/Series detail + archive schemas", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "ctprof");
    const profile = await apiRequest(baseUrl(), `/api/users/${username}`, {}, jar);
    expect(profile.status).toBe(200);
    expect(publicProfileSchema.safeParse(await profile.json()).success).toBe(true);

    const film = await seedTestFilm("Contract Film");
    const filmDetail = await apiRequest(baseUrl(), `/api/movies/${film.tmdbId}/detail`);
    expect(filmDetail.status).toBe(200);
    expect(filmDetailResponseSchema.safeParse(await filmDetail.json()).success).toBe(true);

    const filmArchive = await apiRequest(baseUrl(), "/api/movies/archive");
    expect(filmArchive.status).toBe(200);
    expect(filmArchiveResponseSchema.safeParse(await filmArchive.json()).success).toBe(true);

    const series = await seedTestSeries("Contract Series");
    const seriesDetail = await apiRequest(baseUrl(), `/api/serials/${series.tmdbId}/detail`);
    expect(seriesDetail.status).toBe(200);
    expect(seriesDetailResponseSchema.safeParse(await seriesDetail.json()).success).toBe(true);

    const seriesArchive = await apiRequest(baseUrl(), "/api/serials/archive");
    expect(seriesArchive.status).toBe(200);
    expect(seriesArchiveResponseSchema.safeParse(await seriesArchive.json()).success).toBe(true);
  });

  it("matches diary + review schemas", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "ctdiary");
    const film = await seedTestFilm("Contract Log Film");
    const created = await apiRequest(
      baseUrl(),
      "/api/diary",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          tmdbId: film.tmdbId,
          watchedDate: "2026-01-02",
          rating: 8,
          review: "Contract review",
        }),
      },
      jar,
    );
    expect(created.status).toBe(201);
    const diaryBody = await created.json();
    expect(createDiaryEntryResponseSchema.safeParse(diaryBody).success).toBe(true);

    const parsed = createDiaryEntryResponseSchema.parse(diaryBody);
    const reviewId = parsed.review?.id;
    if (!reviewId) throw new Error("Expected diary create to return a review");

    const reviewResponse = await apiRequest(baseUrl(), `/api/reviews/${reviewId}`);
    expect(reviewResponse.status).toBe(200);
    expect(reviewRecordResponseSchema.safeParse(await reviewResponse.json()).success).toBe(true);

    const profileReview = await apiRequest(baseUrl(), `/api/users/${username}/reviews/${reviewId}`);
    expect([200, 404]).toContain(profileReview.status);
    if (profileReview.status === 200) {
      expect(reviewDetailSchema.safeParse(await profileReview.json()).success).toBe(true);
    }
  });

  it("matches list summary, detail and liked-list schemas", async () => {
    const owner = await signUpTestUser(baseUrl(), "ctlist");
    const liker = await signUpTestUser(baseUrl(), "ctlike");
    const created = await apiRequest(
      baseUrl(),
      "/api/lists",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ title: "Contract List", description: "Wire shape", isPublic: true }),
      },
      owner.jar,
    );
    expect(created.status).toBe(201);
    const listBody = await created.json();
    expect(listBaseSchema.safeParse(listBody).success).toBe(true);

    const list = listBaseSchema.parse(listBody);
    const detail = await apiRequest(baseUrl(), `/api/lists/${list.id}`, {}, owner.jar);
    expect(detail.status).toBe(200);
    expect(listDetailSchema.safeParse(await detail.json()).success).toBe(true);

    const summaries = await apiRequest(baseUrl(), `/api/users/${owner.username}/lists`, {}, owner.jar);
    expect(summaries.status).toBe(200);
    const summaryBody = await summaries.json();
    expect(listSummarySchema.array().safeParse(summaryBody).success).toBe(true);
    expect(listSummarySchema.array().parse(summaryBody).some((summary) => summary.id === list.id)).toBe(true);

    const liked = await apiRequest(
      baseUrl(),
      `/api/lists/${list.id}/like`,
      { method: "POST" },
      liker.jar,
    );
    expect(liked.status).toBe(200);
    const likedLists = await apiRequest(baseUrl(), `/api/users/${liker.username}/liked-lists`, {}, liker.jar);
    expect(likedLists.status).toBe(200);
    const likedBody = await likedLists.json();
    expect(likedListSchema.array().safeParse(likedBody).success).toBe(true);
    expect(likedListSchema.array().parse(likedBody).some((entry) => entry.id === list.id)).toBe(true);
  });

  it("matches the Up Next schema", async () => {
    const { jar } = await signUpTestUser(baseUrl(), "ctupnext");
    const response = await apiRequest(baseUrl(), "/api/serials/up-next?tz=Europe/Istanbul", {}, jar);
    expect(response.status).toBe(200);
    expect(upNextResponseSchema.safeParse(await response.json()).success).toBe(true);
  });

  it("matches the Year in Review schema", async () => {
    const { username } = await signUpTestUser(baseUrl(), "ctrecap");

    const recap = await apiRequest(baseUrl(), `/api/users/${username}/year/2024`);
    expect(recap.status).toBe(200);
    expect(yearReviewSchema.safeParse(await recap.json()).success).toBe(true);
  });

  it("matches feed, interaction and notification schemas", async () => {
    const actor = await signUpTestUser(baseUrl(), "ctfeed");
    const viewer = await signUpTestUser(baseUrl(), "ctview");

    const followed = await apiRequest(
      baseUrl(),
      `/api/social/follow/${actor.username}`,
      { method: "POST" },
      viewer.jar,
    );
    expect(followed.status).toBe(200);

    const filmForFeed = await seedTestFilm("Contract Feed Film");
    const logged = await apiRequest(
      baseUrl(),
      "/api/diary",
      {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          tmdbId: filmForFeed.tmdbId,
          watchedDate: "2026-01-02",
          rating: 8,
          review: "Feed title row",
        }),
      },
      actor.jar,
    );
    expect(logged.status).toBe(201);
    for (const title of ["Contract Feed List A", "Contract Feed List B"]) {
      const made = await apiRequest(
        baseUrl(),
        "/api/lists",
        {
          method: "POST",
          headers: jsonHeaders,
          body: JSON.stringify({ title, isPublic: true }),
        },
        actor.jar,
      );
      expect(made.status).toBe(201);
    }

    const feed = await apiRequest(baseUrl(), "/api/social/feed/grouped", {}, viewer.jar);
    expect(feed.status).toBe(200);
    const feedBody = await feed.json();
    expect(groupedFeedPageSchema.safeParse(feedBody).success).toBe(true);
    const parsedFeed = groupedFeedPageSchema.parse(feedBody);
    expect(parsedFeed.rows.length).toBeGreaterThan(0);
    expect(parsedFeed.rows.some((row) => row.kind === "title")).toBe(true);
    expect(parsedFeed.rows.some((row) => row.kind === "lists" && row.lists.length >= 2)).toBe(true);

    const film = await seedTestFilm("Contract Interaction Film");
    const updated = await apiRequest(
      baseUrl(),
      `/api/interactions/${film.tmdbId}`,
      {
        method: "PUT",
        headers: jsonHeaders,
        body: JSON.stringify({ liked: true, rating: 8 }),
      },
      viewer.jar,
    );
    expect(updated.status).toBe(200);
    expect(mediaInteractionStateSchema.safeParse(await updated.json()).success).toBe(true);

    const notifications = await apiRequest(baseUrl(), "/api/notifications", {}, actor.jar);
    expect(notifications.status).toBe(200);
    expect(notificationPageSchema.safeParse(await notifications.json()).success).toBe(true);

    const unread = await apiRequest(baseUrl(), "/api/notifications/unread-count", {}, actor.jar);
    expect(unread.status).toBe(200);
    expect(unreadCountSchema.safeParse(await unread.json()).success).toBe(true);
  });

  it("validates shared input contract schemas", () => {
    expect(
      requestUploadInputSchema.safeParse({
        uploadType: "avatar",
        contentType: "image/png",
        fileSizeBytes: 1024,
      }).success,
    ).toBe(true);
    expect(
      confirmUploadInputSchema.safeParse({
        uploadType: "avatar",
        publicUrl: "https://cdn.example.com/avatar.png",
      }).success,
    ).toBe(true);
    expect(
      unifiedSearchResultSchema.safeParse({
        mediaType: "movie",
        tmdbId: 1,
        title: "Sample",
        posterPath: null,
        releaseDate: null,
        popularity: 1,
      }).success,
    ).toBe(true);
  });
});
