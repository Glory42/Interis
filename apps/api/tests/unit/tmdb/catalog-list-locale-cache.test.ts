import { afterEach, describe, expect, it } from "bun:test";
import {
  getFilmDetails,
  getNowPlayingFilms,
} from "../../../src/infrastructure/tmdb/films";
import { getPersonDetails } from "../../../src/infrastructure/tmdb/people";
import {
  getOnAirSeries,
  getSeriesAggregateCredits,
  getSeriesDetails,
  getSeriesSeasonDetails,
} from "../../../src/infrastructure/tmdb/tv";
import { getFilmWatchProviders } from "../../../src/infrastructure/tmdb/watch-providers";

const seriesId = 883201;
const originalFetch = globalThis.fetch;
const originalToken = process.env.TMDB_ACCESS_TOKEN;

const englishSeriesDetail = () => ({
  id: seriesId,
  name: "English Show",
  original_name: "English Show",
  poster_path: null,
  backdrop_path: null,
  first_air_date: "2020-01-01",
  last_air_date: null,
  vote_average: 8,
  vote_count: 100,
  original_language: "en",
  episode_run_time: [],
  overview: "English overview",
  tagline: "",
  genres: [],
  status: "Ended",
  in_production: false,
  number_of_seasons: 1,
  number_of_episodes: 2,
  seasons: [
    {
      id: 1,
      name: "Season 1",
      season_number: 1,
      episode_count: 2,
      air_date: "2020-01-01",
      poster_path: null,
    },
  ],
  translations: {
    translations: [
      {
        iso_639_1: "tr",
        iso_3166_1: "TR",
        language: "tr-TR",
        data: { name: "Türkçe Dizi", overview: "Türkçe özet" },
      },
    ],
  },
});

const localizedSeriesDetail = () => ({
  ...englishSeriesDetail(),
  name: "Türkçe Dizi",
  original_name: "Türkçe Dizi",
  seasons: [
    {
      id: 1,
      name: "1. Sezon",
      season_number: 1,
      episode_count: 2,
      air_date: "2020-01-01",
      poster_path: null,
    },
  ],
  translations: undefined,
});

describe("locale-keyed catalog list and series fetchers", () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.TMDB_ACCESS_TOKEN = originalToken;
  });

  it("caches tr and en list fetches separately and repeats hit the cache", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    const fetchedUrls: string[] = [];
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = new URL(typeof input === "string" ? input : input.toString());
      fetchedUrls.push(url.toString());
      const language = url.searchParams.get("language") ?? "en-US";
      if (url.pathname === "/3/movie/now_playing") {
        return Response.json({
          results: [
            {
              id: 883202,
              title: language === "tr-TR" ? "Türkçe Film" : "English Film",
              poster_path: null,
              release_date: "2020-01-01",
              overview: language === "tr-TR" ? "Türkçe özet" : "English overview",
              popularity: 10,
              original_title: "Original Film",
              original_language: "en",
            },
          ],
        });
      }
      if (url.pathname === "/3/tv/on_the_air") {
        return Response.json({
          results: [
            {
              id: 883203,
              name: language === "tr-TR" ? "Türkçe Dizi" : "English Show",
              poster_path: null,
              first_air_date: "2020-01-01",
              overview: language === "tr-TR" ? "Türkçe özet" : "English overview",
              popularity: 9,
              original_name: "Original Show",
              original_language: "en",
            },
          ],
        });
      }
      return new Response("not found", { status: 404 });
    }) as unknown as typeof fetch;

    const filmsTr = await getNowPlayingFilms("tr");
    expect(filmsTr[0]).toMatchObject({
      title: "Türkçe Film",
      translationFallback: false,
    });
    const afterFilmsTr = fetchedUrls.length;
    expect(afterFilmsTr).toBe(2);

    await getNowPlayingFilms("tr");
    expect(fetchedUrls).toHaveLength(afterFilmsTr);

    const filmsEn = await getNowPlayingFilms("en");
    expect(filmsEn[0]).toMatchObject({
      title: "English Film",
      translationFallback: false,
    });
    expect(fetchedUrls).toHaveLength(afterFilmsTr + 1);

    const seriesTr = await getOnAirSeries("tr");
    expect(seriesTr[0]).toMatchObject({
      name: "Türkçe Dizi",
      translationFallback: false,
    });
    const afterSeriesTr = fetchedUrls.length;
    await getOnAirSeries("tr");
    expect(fetchedUrls).toHaveLength(afterSeriesTr);
    await getOnAirSeries("en");
    expect(fetchedUrls).toHaveLength(afterSeriesTr + 1);
  });

  it("localizes series detail season names, extracts translations and separates locale cache entries", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    const fetchedUrls: string[] = [];
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = new URL(typeof input === "string" ? input : input.toString());
      fetchedUrls.push(url.toString());
      if (url.pathname === `/3/tv/${seriesId}`) {
        return Response.json(
          url.searchParams.get("language") === "tr-TR"
            ? localizedSeriesDetail()
            : englishSeriesDetail(),
        );
      }
      if (url.pathname === `/3/tv/${seriesId}/aggregate_credits`) {
        return Response.json({ cast: [], crew: [] });
      }
      return new Response("not found", { status: 404 });
    }) as unknown as typeof fetch;

    const trDetail = await getSeriesDetails(seriesId, "tr");
    expect(trDetail.name).toBe("English Show");
    expect(trDetail.seasons[0]?.name).toBe("1. Sezon");
    expect(trDetail.translations.tr?.title).toBe("Türkçe Dizi");
    const afterTr = fetchedUrls.length;
    expect(afterTr).toBe(2);

    await getSeriesDetails(seriesId, "tr");
    expect(fetchedUrls).toHaveLength(afterTr);

    const enDetail = await getSeriesDetails(seriesId, "en");
    expect(enDetail.seasons[0]?.name).toBe("Season 1");
    expect(fetchedUrls).toHaveLength(afterTr + 1);

    await getSeriesAggregateCredits(seriesId, "tr");
    expect(fetchedUrls.at(-1)).toContain("language=tr-TR");
    const afterCreditsTr = fetchedUrls.length;
    await getSeriesAggregateCredits(seriesId, "tr");
    expect(fetchedUrls).toHaveLength(afterCreditsTr);
    await getSeriesAggregateCredits(seriesId, "en");
    expect(fetchedUrls).toHaveLength(afterCreditsTr + 1);
  });
  it("keys detail, person, provider and season caches by locale and reuses repeated locale hits", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    const fetchedUrls: string[] = [];
    const detailId = 883301;
    const personId = 883302;
    const providerId = 883303;
    const seriesId = 883304;
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = new URL(typeof input === "string" ? input : input.toString());
      fetchedUrls.push(url.toString());
      if (url.pathname === `/3/movie/${detailId}`) {
        return Response.json({
          id: detailId,
          title: "Film",
          poster_path: null,
          backdrop_path: null,
          runtime: null,
          translations: { translations: [] },
        });
      }
      if (url.pathname === `/3/person/${personId}`) {
        return Response.json({
          id: personId,
          name: "Person",
          known_for_department: "Acting",
          profile_path: null,
          biography: "Biography",
        });
      }
      if (url.pathname === "/3/watch/providers/movie") {
        return Response.json({
          results: [
            { provider_id: 7, provider_name: "Stream", logo_path: null, display_priority: 1 },
          ],
        });
      }
      if (url.pathname === `/3/movie/${providerId}/watch/providers`) {
        return Response.json({
          results: {
            US: {
              link: "https://example.test/watch",
              flatrate: [
                { provider_id: 7, provider_name: "Stream", logo_path: null, display_priority: 1 },
              ],
            },
          },
        });
      }
      if (url.pathname === `/3/tv/${seriesId}`) {
        return Response.json({
          id: seriesId,
          name: "Series",
          poster_path: null,
          backdrop_path: null,
          original_language: "en",
          number_of_seasons: 1,
          number_of_episodes: 1,
          seasons: [],
        });
      }
      if (url.pathname === `/3/tv/${seriesId}/season/1`) {
        return Response.json({
          id: 1,
          name: "Season 1",
          season_number: 1,
          poster_path: null,
          episodes: [],
        });
      }
      return new Response("not found", { status: 404 });
    }) as unknown as typeof fetch;

    await getFilmDetails(detailId, "tr");
    const afterFilmTr = fetchedUrls.length;
    await getFilmDetails(detailId, "tr");
    expect(fetchedUrls).toHaveLength(afterFilmTr);
    await getFilmDetails(detailId, "en");
    expect(fetchedUrls).toHaveLength(afterFilmTr + 1);

    await getPersonDetails(personId, "tr");
    const afterPersonTr = fetchedUrls.length;
    await getPersonDetails(personId, "tr");
    expect(fetchedUrls).toHaveLength(afterPersonTr);
    await getPersonDetails(personId, "en");
    expect(fetchedUrls).toHaveLength(afterPersonTr + 1);

    await getFilmWatchProviders(providerId, "tr");
    const afterProvidersTr = fetchedUrls.length;
    await getFilmWatchProviders(providerId, "tr");
    expect(fetchedUrls).toHaveLength(afterProvidersTr);
    await getFilmWatchProviders(providerId, "en");
    expect(fetchedUrls).toHaveLength(afterProvidersTr + 1);

    await getSeriesSeasonDetails(seriesId, 1, "tr");
    const afterSeasonTr = fetchedUrls.length;
    await getSeriesSeasonDetails(seriesId, 1, "tr");
    expect(fetchedUrls).toHaveLength(afterSeasonTr);
    await getSeriesSeasonDetails(seriesId, 1, "en");
    expect(fetchedUrls).toHaveLength(afterSeasonTr + 1);
  });

});
