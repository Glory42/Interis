import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { seedTestFilm, seedTestSeries } from "../../support/factories/media.factory";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";

describe("list detail localization", () => {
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

  it("localizes item titles with fallback flags and leaves list text and notes unchanged", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "listloc");
    const [translatedFilm, missingFilm, translatedSeries] = await Promise.all([
      seedTestFilm("List Locale Film"),
      seedTestFilm("List Missing Film", { translated: false }),
      seedTestSeries("List Locale Series"),
    ]);
    const list = (await (
      await send(jar, "POST", "/api/lists", {
        title: "Yaz Listem",
        description: "Kullanıcı açıklaması",
        isPublic: true,
      })
    ).json()) as { id: string };

    for (const item of [
      { tmdbId: translatedFilm.tmdbId, itemType: "movie", note: "first note" },
      { tmdbId: missingFilm.tmdbId, itemType: "movie", note: "second note" },
      { tmdbId: translatedSeries.tmdbId, itemType: "serial" },
    ]) {
      expect((await send(jar, "POST", `/api/lists/${list.id}/items`, item)).status).toBe(201);
    }

    const tr = (await (await send(jar, "GET", `/api/lists/${list.id}?locale=tr`)).json()) as {
      title: string;
      description: string;
      itemCount: number;
      items: Array<{ tmdbId: number; title: string; note: string | null; translationFallback: boolean }>;
    };
    expect(tr.title).toBe("Yaz Listem");
    expect(tr.description).toBe("Kullanıcı açıklaması");
    expect(tr.itemCount).toBe(3);
    expect(tr.items.find((item) => item.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      title: "List Locale Film (TR)",
      note: "first note",
      translationFallback: false,
    });
    expect(tr.items.find((item) => item.tmdbId === missingFilm.tmdbId)).toMatchObject({
      title: "List Missing Film",
      note: "second note",
      translationFallback: true,
    });
    expect(tr.items.find((item) => item.tmdbId === translatedSeries.tmdbId)).toMatchObject({
      title: "List Locale Series (TR)",
      translationFallback: false,
    });

    const en = (await (await send(jar, "GET", `/api/lists/${list.id}`)).json()) as {
      items: Array<{ tmdbId: number; title: string; translationFallback: boolean }>;
    };
    expect(en.items.find((item) => item.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      title: "List Locale Film",
      translationFallback: false,
    });
    const invalid = (await (await send(jar, "GET", `/api/lists/${list.id}?locale=de`)).json()) as {
      items: Array<{ tmdbId: number; title: string }>;
    };
    expect(invalid.items.find((item) => item.tmdbId === translatedFilm.tmdbId)?.title).toBe(
      "List Locale Film",
    );

    const publicLists = (await (
      await send(jar, "GET", `/api/public/${username}/lists?locale=tr`)
    ).json()) as Array<{
      title: string;
      items: Array<{ tmdbId: number; title: string; translationFallback: boolean }>;
    }>;
    const publicList = publicLists.find((entry) => entry.title === "Yaz Listem");
    expect(publicList?.items.find((item) => item.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      title: "List Locale Film (TR)",
      translationFallback: false,
    });
    expect(publicList?.items.find((item) => item.tmdbId === missingFilm.tmdbId)).toMatchObject({
      title: "List Missing Film",
      translationFallback: true,
    });
    const publicListEn = (await (
      await send(jar, "GET", `/api/public/${username}/lists`)
    ).json()) as Array<{
      title: string;
      items: Array<{ tmdbId: number; title: string; translationFallback: boolean }>;
    }>;
    expect(
      publicListEn.find((entry) => entry.title === "Yaz Listem")?.items.find(
        (item) => item.tmdbId === translatedFilm.tmdbId,
      ),
    ).toMatchObject({ title: "List Locale Film", translationFallback: false });

    const rows = await db
      .select({ id: mediaTranslations.id })
      .from(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, "movie"),
          eq(mediaTranslations.tmdbId, missingFilm.tmdbId),
        ),
      );
    expect(rows).toHaveLength(0);
  });
});
