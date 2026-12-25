import { installTmdbFetchMock } from "./tmdb-fetch-mock";

export type SeriesKind = "translated" | "missing" | "failing" | "upnext" | "foreign";
export const seriesKinds = new Map<number, SeriesKind>();

const genresFor = (language: string | null) =>
  language === "tr-TR"
    ? [{ id: 18, name: "Dram" }, { id: 35, name: "Komedi" }]
    : [{ id: 18, name: "Drama" }, { id: 35, name: "Comedy" }];

const seasonDetail = (
  localized: boolean,
  name = "Season 1",
  episodeName = "Episode 1 One",
) => ({
  id: 1,
  name: localized ? "1. Sezon" : name,
  season_number: 1,
  air_date: "2020-01-01",
  overview: localized ? "Türkçe sezon özeti" : "English season overview",
  poster_path: null,
  episodes: [
    {
      id: 101,
      name: localized ? "Türkçe 1. Bölüm" : episodeName,
      overview: localized ? "Türkçe bölüm özeti" : "English episode overview",
      episode_number: 1,
      season_number: 1,
      still_path: null,
      air_date: "2020-01-02",
      runtime: 45,
    },
  ],
});

const foreignSeason = (language: string | null) =>
  language === "en-US"
    ? seasonDetail(false)
    : {
        id: 1,
        name: "第1シーズン",
        season_number: 1,
        air_date: "2020-01-01",
        overview: "千尋の物語",
        poster_path: null,
        episodes: [
          {
            id: 101,
            name: "千尋の冒険",
            overview: "千尋の物語",
            episode_number: 1,
            season_number: 1,
            still_path: null,
            air_date: "2020-01-02",
            runtime: 45,
          },
        ],
      };

const seriesBase = (id: number, name = `English Series ${id}`) => ({
  id,
  name,
  original_name: name,
  poster_path: null,
  backdrop_path: null,
  first_air_date: "2020-01-01",
  last_air_date: null,
  vote_average: 8,
  vote_count: 100,
  original_language: "en",
  episode_run_time: [45],
  overview: "English overview",
  tagline: "English tagline",
  genres: [{ id: 18, name: "Drama" }],
  status: "Ended",
  in_production: false,
  number_of_seasons: 1,
  number_of_episodes: 2,
  next_episode_to_air: null,
  last_episode_to_air: null,
  created_by: [],
  networks: [],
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
});

const detailFor = (id: number, language: string | null) => {
  const kind = seriesKinds.get(id) ?? "missing";
  if (kind === "failing") return new Response("not found", { status: 404 });
  if (kind === "foreign") {
    const base = seriesBase(id, "Spirited Series");
    const foreignSeasons = [
      {
        id: 1,
        name: "第1シーズン",
        season_number: 1,
        episode_count: 2,
        air_date: "2020-01-01",
        poster_path: null,
      },
    ];
    if (language === "en-US") {
      return Response.json({
        ...base,
        original_name: "千と千尋の神隠し",
        original_language: "ja",
        translations: {
          translations: [
            {
              iso_639_1: "tr",
              iso_3166_1: "TR",
              language: "tr-TR",
              data: {
                name: "Ruhların Kaçışı Dizisi",
                overview: "千尋の物語",
                tagline: "千尋",
              },
            },
          ],
        },
      });
    }
    return Response.json({
      ...base,
      name: language === "ja" ? "千と千尋の神隠し" : "Ruhların Kaçışı Dizisi",
      original_name: "千と千尋の神隠し",
      original_language: "ja",
      overview: "千尋の物語",
      tagline: "千尋",
      seasons: foreignSeasons,
    });
  }
  if (language === "tr-TR" && kind === "translated") {
    return Response.json({
      ...seriesBase(id, `Türkçe Dizi ${id}`),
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
    });
  }
  if (kind === "translated") {
    return Response.json({
      ...seriesBase(id),
      translations: {
        translations: [
          {
            iso_639_1: "tr",
            iso_3166_1: "TR",
            language: "tr-TR",
            data: {
              name: `Türkçe Dizi ${id}`,
              overview: "Türkçe dizi özeti",
              tagline: "Türkçe dizi sloganı",
            },
          },
        ],
      },
    });
  }
  return Response.json({ ...seriesBase(id), translations: { translations: [] } });
};

const searchFixture = (query: string, language: string | null) => {
  if (query === "locale-tv-translated") {
    return language === "tr-TR"
      ? { name: "Türkçe Dizi Arama", overview: "Türkçe dizi arama özeti", originalName: "Original Show", originalLanguage: "en" }
      : { name: "English Show", overview: "English show overview", originalName: "Original Show", originalLanguage: "en" };
  }
  if (query === "locale-tv-missing") {
    return { name: "English Missing Show", overview: "English missing overview", originalName: "Original Show", originalLanguage: "en" };
  }
  if (query === "locale-tv-foreign") {
    if (language === "tr-TR" || language === "ja") {
      return { name: "千と千尋の神隠し", overview: "千尋の物語", originalName: "千と千尋の神隠し", originalLanguage: "ja" };
    }
    return { name: "Spirited Show", overview: "English foreign overview", originalName: "千と千尋の神隠し", originalLanguage: "ja" };
  }
  return null;
};

const listSeriesItem = (id: number, name: string, overview: string) => ({
  id,
  name,
  poster_path: null,
  backdrop_path: null,
  first_air_date: "2020-01-01",
  original_name: `Original ${id}`,
  original_language: "en",
  vote_average: 8,
  vote_count: 100,
  overview,
  genre_ids: [18],
  popularity: 10,
});


const archiveItem = (id: number, name: string, overview: string) => ({
  id,
  name,
  poster_path: null,
  backdrop_path: null,
  first_air_date: "2020-01-01",
  original_language: "en",
  vote_average: 8,
  vote_count: 100,
  overview,
  genre_ids: [18],
  popularity: 10,
  original_name: `Original ${id}`,
});

export const archiveTranslatedId = 883531;
export const archiveMissingId = 883532;
export const trendingSeriesId = 883533;

export const tmdb = installTmdbFetchMock((url) => {
  const language = url.searchParams.get("language");
  if (url.pathname === "/3/genre/tv/list") {
    return Response.json({ genres: genresFor(language) });
  }
  if (url.pathname === "/3/watch/providers/tv") {
    return Response.json({
      results: [
        {
          provider_id: 7,
          provider_name: language === "tr-TR" ? "TR Dizi Yayın" : "TV Stream",
          logo_path: null,
          display_priority: 1,
        },
      ],
    });
  }
  if (url.pathname === "/3/search/tv") {
    const fixture = searchFixture(url.searchParams.get("query") ?? "", language);
    if (!fixture) return Response.json({ results: [] });
    return Response.json({
      results: [
        {
          id: 883520,
          name: fixture.name,
          poster_path: null,
          first_air_date: "2020-01-01",
          overview: fixture.overview,
          popularity: 10,
          original_name: fixture.originalName,
          original_language: fixture.originalLanguage,
        },
      ],
    });
  }
  if (url.pathname === "/3/tv/on_the_air") {
    return Response.json({
      results: [
        listSeriesItem(
          883521,
          language === "tr-TR" ? "Türkçe Yayında" : "English On Air",
          language === "tr-TR" ? "Türkçe yayın özeti" : "English on air overview",
        ),
      ],
    });
  }
  if (url.pathname === "/3/trending/tv/week") {
    return Response.json({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: [
        listSeriesItem(
          883522,
          language === "tr-TR" ? "Türkçe Trend Dizi" : "English Trend Show",
          language === "tr-TR" ? "Türkçe trend dizi özeti" : "English trend overview",
        ),
      ],
    });
  }
  if (url.pathname === "/3/discover/tv") {
    return Response.json({
      page: 1,
      total_pages: 1,
      total_results: 2,
      results: [
        archiveItem(
          archiveTranslatedId,
          language === "tr-TR" ? "Türkçe Dizi Arşiv" : "English Series Archive",
          language === "tr-TR" ? "Türkçe dizi arşiv özeti" : "English archive overview",
        ),
        archiveItem(
          archiveMissingId,
          "English Series Archive Two",
          "English archive overview two",
        ),
      ],
    });
  }
  const seasonMatch = /^\/3\/tv\/(\d+)\/season\/(\d+)$/.exec(url.pathname);
  if (seasonMatch) {
    const id = Number(seasonMatch[1]);
    const kind = seriesKinds.get(id) ?? "missing";
    if (kind === "failing") return new Response("not found", { status: 404 });
    if (kind === "foreign") return Response.json(foreignSeason(language));
    const localized = kind !== "missing" && language === "tr-TR";
    return Response.json(seasonDetail(localized));
  }
  const seriesMatch = /^\/3\/tv\/(\d+)(?:\/(.*))?$/.exec(url.pathname);
  if (seriesMatch) {
    const id = Number(seriesMatch[1]);
    const sub = seriesMatch[2];
    if (sub === "watch/providers") {
      return Response.json({
        results: {
          US: {
            link: "https://example.test/tv-watch",
            flatrate: [
              {
                provider_id: 7,
                provider_name: "TV Stream",
                logo_path: null,
                display_priority: 1,
              },
            ],
          },
        },
      });
    }
    if (sub === "aggregate_credits") {
      if ((seriesKinds.get(id) ?? "missing") === "failing") {
        return new Response("not found", { status: 404 });
      }
      return Response.json({ cast: [], crew: [] });
    }
    if (sub === "recommendations" || sub === "similar") {
      return Response.json({
        page: 1,
        total_pages: 1,
        total_results: 1,
        results: [
          listSeriesItem(
            id + 1000,
            language === "tr-TR" ? `Türkçe Benzer Dizi ${id}` : `English Similar Series ${id}`,
            language === "tr-TR" ? "Türkçe benzer dizi özeti" : "English similar series overview",
          ),
        ],
      });
    }
    if (sub === undefined) return detailFor(id, language);
  }
  return new Response("not found", { status: 404 });
});
