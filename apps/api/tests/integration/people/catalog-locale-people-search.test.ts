import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { PeopleCacheService } from "../../../src/modules/people/services/people-cache.service";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import {
  startTestServer,
  type RunningTestServer,
} from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";

type PersonKind = "translated" | "missing";
const personKinds = new Map<number, PersonKind>();
const personFixtureIds = { translated: 884001, missing: 884002 };

const personDetail = (id: number, language: string | null) => {
  const kind = personKinds.get(id) ?? "translated";
  const biography =
    kind === "translated" && language === "tr-TR"
      ? "Türkçe biyografi"
      : "English biography";
  return {
    id,
    name: `Person ${id}`,
    known_for_department: "Acting",
    profile_path: null,
    biography,
    birthday: null,
    deathday: null,
    place_of_birth: null,
    popularity: 1,
    external_ids: {},
    also_known_as: [],
  };
};

const combinedCredits = (id: number, language: string | null) => {
  const kind = personKinds.get(id) ?? "translated";
  const localized = kind === "translated" && language === "tr-TR";
  return {
    cast: [
      {
        id: 884101,
        media_type: "movie",
        title: localized ? "Türkçe Yapım" : "English Production",
        original_title: "Original Production",
        original_language: "en",
        overview: localized ? "Türkçe açıklama" : "English overview",
        poster_path: null,
        backdrop_path: null,
        character: "Hero",
        order: 0,
        release_date: "2020-01-01",
        vote_average: 7,
        vote_count: 100,
      },
    ],
    crew: [
      {
        id: 884102,
        media_type: "movie",
        title: localized ? "Türkçe Yönetmenlik" : "English Crew Film",
        original_title: "Original Crew",
        original_language: "en",
        overview: localized ? "Türkçe ekip açıklaması" : "English crew overview",
        poster_path: null,
        backdrop_path: null,
        job: "Director",
        department: "Directing",
        release_date: "2019-01-01",
        vote_average: 8,
        vote_count: 10,
      },
    ],
  };
};

const searchItem = (id: number, title: string, overview: string, popularity: number) => ({
  id,
  title,
  name: title,
  poster_path: null,
  release_date: "2020-01-01",
  first_air_date: "2020-01-01",
  overview,
  popularity,
  original_title: `Original ${id}`,
  original_name: `Original ${id}`,
  original_language: "en",
});

const tmdb = installTmdbFetchMock((url) => {
  const language = url.searchParams.get("language");
  if (url.pathname === "/3/search/movie" && url.searchParams.get("query") === "locale-unified") {
    return Response.json({
      results: [
        searchItem(
          884201,
          language === "tr-TR" ? "Türkçe Birleşik Film" : "English Unified Film",
          language === "tr-TR" ? "Türkçe birleşik film özeti" : "English unified film overview",
          20,
        ),
      ],
    });
  }
  if (url.pathname === "/3/search/tv" && url.searchParams.get("query") === "locale-unified") {
    return Response.json({
      results: [
        searchItem(
          884202,
          language === "tr-TR" ? "Türkçe Birleşik Dizi" : "English Unified Show",
          language === "tr-TR" ? "Türkçe birleşik dizi özeti" : "English unified show overview",
          10,
        ),
      ],
    });
  }
  if (url.pathname === "/3/search/movie" && url.searchParams.get("query") === "locale-unified-missing") {
    return Response.json({
      results: [
        searchItem(884203, "English Missing Search", "English missing overview", 5),
      ],
    });
  }
  if (url.pathname === "/3/search/tv") {
    return Response.json({ results: [] });
  }
  const personMatch = /^\/3\/person\/(\d+)(?:\/(.*))?$/.exec(url.pathname);
  if (personMatch) {
    const id = Number(personMatch[1]);
    if (!personKinds.has(id)) return new Response("not found", { status: 404 });
    const sub = personMatch[2];
    if (sub === "combined_credits") return Response.json(combinedCredits(id, language));
    if (sub === "external_ids") return Response.json({});
    if (sub === "images") return Response.json({ profiles: [] });
    if (sub === undefined) return Response.json(personDetail(id, language));
  }
  return new Response("not found", { status: 404 });
});

const seedPerson = async (id: number, kind: PersonKind) => {
  personKinds.set(id, kind);
  const cached = await PeopleCacheService.upsertPersonCache({
    tmdbPersonId: id,
    name: `Person ${id}`,
    knownForDepartment: "Acting",
    routeRoleHints: ["actor"],
    profilePath: null,
    popularity: 1,
  });
  if (!cached) throw new Error("Failed to seed person");
  return cached;
};

describe("people and unified search with ?locale=tr", () => {
  let testServer: RunningTestServer | null = null;
  const baseUrl = () => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    if (testServer) await testServer.close();
    testServer = null;
    tmdb.restore();
  });

  it("localizes unified search titles with fallback and invalid-locale safety", async () => {
    const search = async (path: string) => {
      const response = await apiRequest(baseUrl(), path);
      expect(response.status).toBe(200);
      return (await response.json()) as Array<{
        mediaType: string;
        title: string;
        translationFallback: boolean;
      }>;
    };

    const trResults = await search("/api/search?query=locale-unified&locale=tr");
    expect(trResults).toEqual([
      expect.objectContaining({
        mediaType: "movie",
        title: "Türkçe Birleşik Film",
        translationFallback: false,
      }),
      expect.objectContaining({
        mediaType: "tv",
        title: "Türkçe Birleşik Dizi",
        translationFallback: false,
      }),
    ]);

    const missing = await search("/api/search?query=locale-unified-missing&locale=tr");
    expect(missing[0]).toMatchObject({
      title: "English Missing Search",
      translationFallback: true,
    });
    const english = await search("/api/search?query=locale-unified");
    expect(english.find((result) => result.mediaType === "movie")?.title).toBe(
      "English Unified Film",
    );
    const headerSearch = (await (
      await apiRequest(baseUrl(), "/api/search?query=locale-unified", {
        headers: { "accept-language": "tr-TR" },
      })
    ).json()) as Array<{ title: string }>;
    expect(headerSearch.find((result) => result.title.includes("Unified"))?.title).toBe(
      "English Unified Film",
    );
    const invalid = await search("/api/search?query=locale-unified&locale=de");
    expect(invalid.find((result) => result.mediaType === "movie")?.title).toBe(
      "English Unified Film",
    );
  });

  it("localizes person biography and credits with fallback flags and no translation writes", async () => {
    const translated = await seedPerson(personFixtureIds.translated, "translated");
    const detailResponse = await apiRequest(
      baseUrl(),
      `/api/people/actor/${translated.slug}?locale=tr`,
    );
    expect(detailResponse.status).toBe(200);
    const detail = (await detailResponse.json()) as {
      person: { biography: string | null; translationFallback: boolean };
      knownFor: Array<{ title: string; translationFallback: boolean }>;
    };
    expect(detail.person).toMatchObject({
      biography: "Türkçe biyografi",
      translationFallback: false,
    });
    expect(detail.knownFor[0]).toMatchObject({
      title: "Türkçe Yapım",
      translationFallback: false,
    });

    const headerDetail = (await (
      await apiRequest(baseUrl(), `/api/people/actor/${translated.slug}`, {
        headers: { "accept-language": "tr-TR" },
      })
    ).json()) as { person: { biography: string | null } };
    expect(headerDetail.person.biography).toBe("English biography");

    const creditsResponse = await apiRequest(
      baseUrl(),
      `/api/people/actor/${translated.slug}/credits?locale=tr&type=crew`,
    );
    const credits = (await creditsResponse.json()) as {
      items: Array<{ title: string; translationFallback: boolean }>;
    };
    expect(credits.items.map((item) => item.title)).toEqual(["Türkçe Yönetmenlik"]);
    expect(credits.items.every((item) => item.translationFallback === false)).toBe(true);

    const missing = await seedPerson(personFixtureIds.missing, "missing");
    const missingDetail = (await (
      await apiRequest(baseUrl(), `/api/people/actor/${missing.slug}?locale=tr`)
    ).json()) as {
      person: { biography: string | null; translationFallback: boolean };
      knownFor: Array<{ title: string; translationFallback: boolean }>;
    };
    expect(missingDetail.person).toMatchObject({
      biography: "English biography",
      translationFallback: true,
    });
    expect(missingDetail.knownFor[0]).toMatchObject({
      title: "English Production",
      translationFallback: true,
    });

    const missingCredits = (await (
      await apiRequest(baseUrl(), `/api/people/actor/${missing.slug}/credits?locale=tr`)
    ).json()) as { items: Array<{ title: string; translationFallback: boolean }> };
    expect(missingCredits.items.length).toBeGreaterThan(0);
    expect(missingCredits.items.every((item) => item.translationFallback === true)).toBe(true);

    const rows = await db
      .select({ id: mediaTranslations.id })
      .from(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, "movie"),
          eq(mediaTranslations.tmdbId, 884101),
        ),
      );
    expect(rows).toHaveLength(0);
  });
});
