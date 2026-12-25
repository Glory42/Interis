import { afterEach, describe, expect, it } from "bun:test";
import { getFilmDetails, getSimilarFilms, searchFilms } from "../../../src/infrastructure/tmdb/films";
import { getPersonCombinedCredits, getPersonDetails } from "../../../src/infrastructure/tmdb/people";
import { getFilmWatchProviders } from "../../../src/infrastructure/tmdb/watch-providers";

describe("locale-keyed TMDB caches", () => {
  const originalFetch = globalThis.fetch;
  const originalToken = process.env.TMDB_ACCESS_TOKEN;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.TMDB_ACCESS_TOKEN = originalToken;
  });

  it("separates en and tr entries and hits cache for repeated locale calls", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    const fetchedUrls: string[] = [];
    const filmId = 882001;
    const personId = 882002;
    const providerFilmId = 882003;
    const fallbackPersonId = 882004;
    const creditsPersonId = 882005;
    const similarFilmId = 882006;

    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input.toString();
      fetchedUrls.push(url);
      const parsed = new URL(url);
      const language = parsed.searchParams.get("language") ?? "en-US";

      if (parsed.pathname === "/3/search/movie") {
        const query = parsed.searchParams.get("query");
        if (query === "turkish-only-query") {
          if (language === "tr-TR") {
            return Response.json({
              results: [
                {
                  id: 9003,
                  title: "Ruhların Kaçışı",
                  poster_path: null,
                  release_date: "2001-07-20",
                  overview: "千尋の物語",
                  popularity: 50,
                  original_title: "千と千尋の神隠し",
                  original_language: "ja",
                },
              ],
            });
          }
          return Response.json({ results: [] });
        }
        if (query === "foreign-film-query") {
          const original = {
            id: 9002,
            title: "千と千尋の神隠し",
            poster_path: null,
            release_date: "2001-07-20",
            overview: "千尋の物語",
            popularity: 50,
            original_title: "千と千尋の神隠し",
            original_language: "ja",
          };
          if (language === "tr-TR") {
            return Response.json({
              results: [
                {
                  ...original,
                  title: "Ruhların Kaçışı",
                  overview: "千尋の物語",
                },
              ],
            });
          }
          if (language === "ja") {
            return Response.json({ results: [original] });
          }
          return Response.json({
            results: [
              {
                ...original,
                title: "Spirited Away",
                overview: "English overview",
              },
            ],
          });
        }
        const title = language === "tr-TR" ? "Türkçe Film" : "English Film";
        const overview = language === "tr-TR" ? "Türkçe özet" : "English overview";
        return Response.json({
          results: [
            {
              id: 9001,
              title,
              poster_path: "/poster.jpg",
              release_date: "2020-01-01",
              overview,
              popularity: 10,
              original_title: "Original Film",
              original_language: "en",
            },
          ],
        });
      }
      if (parsed.pathname === `/3/movie/${filmId}`) {
        return Response.json({
          id: filmId,
          title: "English Detail",
          poster_path: null,
          backdrop_path: null,
          runtime: null,
          translations: {
            translations: [
              {
                language: "tr-TR",
                iso_639_1: "tr",
                data: { title: "Türkçe Detay", overview: "Türkçe detay özeti" },
              },
            ],
          },
        });
      }
      if (parsed.pathname === `/3/person/${personId}`) {
        return Response.json({
          id: personId,
          name: "Person",
          profile_path: null,
          biography:
            language === "tr-TR" ? "Türkçe biyografi" : "English biography",
        });
      }
      if (parsed.pathname === `/3/person/${fallbackPersonId}`) {
        // TMDB returns the English biography for both languages when tr is missing.
        return Response.json({
          id: fallbackPersonId,
          name: "Fallback Person",
          profile_path: null,
          biography: "English biography",
        });
      }
      if (parsed.pathname === `/3/person/${creditsPersonId}/combined_credits`) {
        return Response.json({
          cast: [
            {
              id: 7001,
              media_type: "movie",
              title: language === "tr-TR" ? "Türkçe Yapım" : "English Production",
              original_title: "Original Production",
              original_language: "en",
              overview: language === "tr-TR" ? "Türkçe açıklama" : "English overview",
              poster_path: null,
              backdrop_path: null,
              character: "Hero",
              order: 0,
              release_date: "2020-01-01",
              vote_average: 7,
              vote_count: 10,
            },
          ],
          crew: [],
        });
      }
      if (
        parsed.pathname === `/3/movie/${similarFilmId}/recommendations` ||
        parsed.pathname === `/3/movie/${similarFilmId}/similar`
      ) {
        if (language !== "tr-TR") {
          return new Response("not found", { status: 404 });
        }
        return Response.json({
          page: 1,
          total_pages: 1,
          total_results: 1,
          results: [
            {
              id: 9004,
              title: "Ruhların Kaçışı",
              poster_path: null,
              backdrop_path: null,
              release_date: "2001-07-20",
              original_language: "ja",
              vote_average: 8,
              vote_count: 100,
              overview: "千尋の物語",
              genre_ids: [],
              popularity: 50,
              original_title: "千と千尋の神隠し",
            },
          ],
        });
      }
      if (parsed.pathname === `/3/watch/providers/movie`) {
        return Response.json({
          results: [
            {
              provider_id: 7,
              provider_name: language === "tr-TR" ? "TR Stream" : "Stream",
              logo_path: null,
              display_priority: 1,
            },
          ],
        });
      }
      if (parsed.pathname === `/3/movie/${providerFilmId}/watch/providers`) {
        return Response.json({
          results: {
            US: {
              link: "https://example.test/watch",
              flatrate: [
                {
                  provider_id: 7,
                  provider_name: "Stream",
                  logo_path: null,
                  display_priority: 1,
                },
              ],
            },
          },
        });
      }
      return new Response("not found", { status: 404 });
    }) as unknown as typeof fetch;

    // searchFilms: tr fetches tr + en, cached; en gets its own entry.
    const searchTr = await searchFilms("cache-key-film-query", "tr");
    expect(searchTr[0]).toMatchObject({
      title: "Türkçe Film",
      overview: "Türkçe özet",
      translationFallback: false,
    });
    const afterSearchTr = fetchedUrls.length;
    expect(afterSearchTr).toBe(2);

    await searchFilms("cache-key-film-query", "tr");
    expect(fetchedUrls).toHaveLength(afterSearchTr);

    const searchEn = await searchFilms("cache-key-film-query", "en");
    expect(searchEn[0]).toMatchObject({
      title: "English Film",
      translationFallback: false,
    });
    expect(fetchedUrls).toHaveLength(afterSearchTr + 1);

    // A non-English original list item is verified against the original-language
    // response, so an original overview returned for tr is rejected as Turkish.
    const foreignSearch = await searchFilms("foreign-film-query", "tr");
    expect(foreignSearch[0]).toMatchObject({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      translationFallback: true,
    });
    expect(
      fetchedUrls.some(
        (url) =>
          url.includes("/search/movie") &&
          url.includes("query=foreign-film-query") &&
          url.includes("language=ja"),
      ),
    ).toBe(true);

    const requestCountBeforeOrphan = fetchedUrls.length;
    await expect(searchFilms("turkish-only-query", "tr")).resolves.toEqual([]);
    expect(fetchedUrls).toHaveLength(requestCountBeforeOrphan + 2);
    expect(
      fetchedUrls
        .slice(requestCountBeforeOrphan)
        .some((url) => url.includes("query=turkish-only-query") && url.includes("language=ja")),
    ).toBe(false);

    // A localized similar list without an English counterpart is dropped instead
    // of presenting its original-language overview as Turkish fallback.
    await expect(getSimilarFilms(similarFilmId, "tr")).resolves.toEqual([]);

    // getFilmDetails: append_to_response=translations, keyed per locale.
    const detailTr = await getFilmDetails(filmId, "tr");
    expect(detailTr.translations.tr?.title).toBe("Türkçe Detay");
    expect(fetchedUrls.at(-1)).toContain(
      `/movie/${filmId}?language=en-US&append_to_response=translations`,
    );
    const afterDetailTr = fetchedUrls.length;
    await getFilmDetails(filmId, "tr");
    expect(fetchedUrls).toHaveLength(afterDetailTr);
    await getFilmDetails(filmId, "en");
    expect(fetchedUrls).toHaveLength(afterDetailTr + 1);

    // getPersonDetails: tr biography fallback and locale cache separation.
    const personTr = await getPersonDetails(personId, "tr");
    expect(personTr.biography).toBe("Türkçe biyografi");
    expect(personTr.translationFallback).toBe(false);
    const afterPersonTr = fetchedUrls.length;
    expect(afterPersonTr).toBeGreaterThanOrEqual(2);
    await getPersonDetails(personId, "tr");
    expect(fetchedUrls).toHaveLength(afterPersonTr);
    await getPersonDetails(personId, "en");
    expect(fetchedUrls).toHaveLength(afterPersonTr + 1);

    const personFallback = await getPersonDetails(fallbackPersonId, "tr");
    expect(personFallback.biography).toBe("English biography");
    expect(personFallback.translationFallback).toBe(true);

    // Combined credits localize titles/overviews and cache per locale.
    const creditsTr = await getPersonCombinedCredits(creditsPersonId, "tr");
    expect(creditsTr.cast[0]).toMatchObject({
      title: "Türkçe Yapım",
      overview: "Türkçe açıklama",
      translationFallback: false,
    });
    const afterCreditsTr = fetchedUrls.length;
    await getPersonCombinedCredits(creditsPersonId, "tr");
    expect(fetchedUrls).toHaveLength(afterCreditsTr);
    const creditsEn = await getPersonCombinedCredits(creditsPersonId, "en");
    expect(creditsEn.cast[0]).toMatchObject({
      title: "English Production",
      translationFallback: false,
    });
    expect(fetchedUrls).toHaveLength(afterCreditsTr + 1);

    // Watch providers: localized provider catalog maps names; default en keeps exact path.
    const providersTr = await getFilmWatchProviders(providerFilmId, "tr");
    expect(providersTr.results.US?.flatrate[0]?.provider_name).toBe("TR Stream");
    const afterProvidersTr = fetchedUrls.length;
    expect(fetchedUrls.some((url) => url.includes("/watch/providers/movie?language=tr-TR"))).toBe(
      true,
    );
    expect(
      fetchedUrls.some((url) =>
        url.includes(`/movie/${providerFilmId}/watch/providers?language=tr-TR`),
      ),
    ).toBe(true);
    await getFilmWatchProviders(providerFilmId, "tr");
    expect(fetchedUrls).toHaveLength(afterProvidersTr);
    const providersEn = await getFilmWatchProviders(providerFilmId, "en");
    expect(providersEn.results.US?.flatrate[0]?.provider_name).toBe("Stream");
    expect(fetchedUrls.at(-1)).toContain(
      `/movie/${providerFilmId}/watch/providers`,
    );
    expect(fetchedUrls.at(-1)).not.toContain("language=");
  });
});
