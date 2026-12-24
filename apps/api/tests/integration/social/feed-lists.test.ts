import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { activityItems, readFollowingFeed } from "../../support/app/following-feed";
import { seedTestFilm } from "../../support/factories/media.factory";
import { db } from "../../../src/infrastructure/database/db";
import { user } from "../../../src/infrastructure/database/auth.entity";
import { films } from "../../../src/modules/films/films.entity";
import { activities } from "../../../src/modules/social/social.entity";
import { ActivityRecorder } from "../../../src/modules/social/services/activity-recorder.service";

describe("created_list items follow the live list (#81)", () => {
  let testServer: RunningTestServer | null = null;

  const getServer = (): RunningTestServer => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer;
  };

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    if (!testServer) return;
    await testServer.close();
    testServer = null;
  });

  const send = async (jar: CookieJar | undefined, method: string, path: string, body?: unknown) => {
    const response = await apiRequest(
      getServer().baseUrl,
      path,
      {
        method,
        headers: body === undefined ? {} : { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      jar,
    );
    expect(response.status).toBeLessThan(300);
    return (await response.json().catch(() => null)) as Record<string, unknown> | null;
  };

  const listItems = async (jar: CookieJar) =>
    activityItems((await readFollowingFeed(getServer().baseUrl, jar)).rows).filter(
      (item) => item.type === "created_list",
    );

  const createList = async (jar: CookieJar, title: string, isPublic: boolean) =>
    ((await send(jar, "POST", "/api/lists", { title, isPublic })) as { id: string }).id;

  it("keeps a private list's title out of every feed", async () => {
    const author = await signUpTestUser(getServer().baseUrl, "flpriva");
    const fan = await signUpTestUser(getServer().baseUrl, "flprivf");
    await send(fan.jar, "POST", `/api/social/follow/${author.username}`);

    await createList(author.jar, "Secret guilty pleasures", false);

    for (const response of [
      await send(fan.jar, "GET", "/api/social/feed/grouped"),
      await send(author.jar, "GET", "/api/social/feed/grouped"),
      await send(undefined, "GET", `/api/public/${author.username}/activity`),
    ]) {
      expect(JSON.stringify(response)).not.toContain("Secret guilty pleasures");
    }
  });

  it("follows renames and visibility changes", async () => {
    const author = await signUpTestUser(getServer().baseUrl, "flrena");
    const listId = await createList(author.jar, "Old title", true);
    expect((await listItems(author.jar))[0]?.metadata).toMatchObject({ listId, listTitle: "Old title" });

    // The author's feed was cached by the read above; the edits must clear it.
    await send(author.jar, "PATCH", `/api/lists/${listId}`, { title: "New title" });
    expect((await listItems(author.jar))[0]?.metadata.listTitle).toBe("New title");

    await send(author.jar, "PATCH", `/api/lists/${listId}`, { isPublic: false });
    expect(await listItems(author.jar)).toHaveLength(0);

    await send(author.jar, "PATCH", `/api/lists/${listId}`, { isPublic: true });
    expect(await listItems(author.jar)).toHaveLength(1);
  });

  it("hydrates a list's description, item count and four covers", async () => {
    const author = await signUpTestUser(getServer().baseUrl, "fldetai");
    const created = await send(author.jar, "POST", "/api/lists", {
      title: "Rainy Sunday",
      description: "Warm mugs and old friends.",
      isPublic: true,
    });
    const listId = created!.id as string;
    const films = await Promise.all(Array.from({ length: 5 }, (_, index) => seedTestFilm(`Listed film ${index}`)));
    for (const film of films) {
      await send(author.jar, "POST", `/api/lists/${listId}/items`, { tmdbId: film.tmdbId, itemType: "movie" });
    }

    const [item] = await listItems(author.jar);
    expect(item?.list).toMatchObject({
      id: listId,
      title: "Rainy Sunday",
      description: "Warm mugs and old friends.",
      isRanked: false,
      isPublic: true,
      derivedType: "movie",
      itemCount: 5,
    });
    expect(item?.list?.coverImages).toHaveLength(4);
  });

  it("refreshes cached list cover order after a reorder", async () => {
    const author = await signUpTestUser(getServer().baseUrl, "flreord");
    const listId = await createList(author.jar, "Cover order", true);
    const seededFilms = await Promise.all(
      Array.from({ length: 4 }, (_, index) => seedTestFilm(`Cover film ${index}`)),
    );
    await Promise.all(
      seededFilms.map((film, index) =>
        db.update(films).set({ posterPath: `/cover-${index}.jpg` }).where(eq(films.id, film.id)),
      ),
    );

    const entryIds: string[] = [];
    for (const film of seededFilms) {
      const added = await send(author.jar, "POST", `/api/lists/${listId}/items`, {
        tmdbId: film.tmdbId,
        itemType: "movie",
      });
      entryIds.push((added as { entry: { id: string } }).entry.id);
    }

    const covers = async () =>
      (await listItems(author.jar))[0]?.list?.coverImages.map((cover) => cover.posterPath);
    expect(await covers()).toEqual(["/cover-0.jpg", "/cover-1.jpg", "/cover-2.jpg", "/cover-3.jpg"]);

    const reversed = [...entryIds].reverse();
    await send(author.jar, "PATCH", `/api/lists/${listId}/reorder`, {
      items: reversed.map((id, index) => ({ id, position: index + 1 })),
    });

    expect(await covers()).toEqual(["/cover-3.jpg", "/cover-2.jpg", "/cover-1.jpg", "/cover-0.jpg"]);
  });

  it("refreshes cached list item counts after adding and removing an item", async () => {
    const author = await signUpTestUser(getServer().baseUrl, "flitem");
    const listId = await createList(author.jar, "Live count", true);
    expect((await listItems(author.jar))[0]?.list).toMatchObject({ itemCount: 0 });

    const film = await seedTestFilm("Counted film");
    const added = await send(author.jar, "POST", `/api/lists/${listId}/items`, {
      tmdbId: film.tmdbId,
      itemType: "movie",
    });
    expect((await listItems(author.jar))[0]?.list).toMatchObject({ itemCount: 1 });

    const entryId = (added?.entry as { id: string }).id;
    await send(author.jar, "DELETE", `/api/lists/${listId}/items/${entryId}`);
    expect((await listItems(author.jar))[0]?.list).toMatchObject({ itemCount: 0 });
  });

  it("leaves cached feeds alone when only an entry note changes", async () => {
    const author = await signUpTestUser(getServer().baseUrl, "flnote");
    const listId = await createList(author.jar, "Note test", true);
    const film = await seedTestFilm("Note film");
    const added = await send(author.jar, "POST", `/api/lists/${listId}/items`, {
      tmdbId: film.tmdbId,
      itemType: "movie",
    });
    const entryId = (added?.entry as { id: string }).id;
    const invalidate = spyOn(ActivityRecorder, "invalidateFeeds");

    try {
      await send(author.jar, "PATCH", `/api/lists/${listId}/items/${entryId}`, {
        note: "Viewing order note",
      });
      expect(invalidate).not.toHaveBeenCalled();
    } finally {
      invalidate.mockRestore();
    }
  });

  it("folds same-day list creations into one lists row", async () => {
    const author = await signUpTestUser(getServer().baseUrl, "flfold");
    await createList(author.jar, "Certified Bangers", true);
    await createList(author.jar, "Tastefully Unwell", true);

    const { rows } = await readFollowingFeed(getServer().baseUrl, author.jar);
    const listRows = rows.filter((row) => row.kind === "lists");
    expect(listRows).toHaveLength(1);
    const row = listRows[0]!;
    expect(row.lists.map((list) => list.title)).toEqual(["Tastefully Unwell", "Certified Bangers"]);
    expect(row.actor.username).toBe(author.username);
    expect(row.createdAt).toBeTruthy();
  });

  it("removes a deleted list's feed row", async () => {
    const author = await signUpTestUser(getServer().baseUrl, "fldela");
    const [authorRow] = await db.select({ id: user.id }).from(user).where(eq(user.username, author.username));
    const listId = await createList(author.jar, "Short-lived", true);

    await send(author.jar, "DELETE", `/api/lists/${listId}`);
    const rows = await db
      .select({ id: activities.id })
      .from(activities)
      .where(and(eq(activities.userId, authorRow!.id), eq(activities.type, "created_list")));
    expect(rows).toHaveLength(0);
    expect(await listItems(author.jar)).toHaveLength(0);
  });
});
