import { installTmdbFetchMock } from "./tmdb-fetch-mock";

export type FilmKind =
  | "translated"
  | "missing"
  | "failing"
  | "foreignFallback"
  | "foreignMixed";
export const filmKinds = new Map<number, FilmKind>();
export const archiveTranslatedId = 883401;
export const archiveMissingId = 883402;

const genresFor = (language: string | null) =>
  language === "tr-TR"
    ? [{ id: 18, name: "Dram" }, { id: 35, name: "Komedi" }]
    : [{ id: 18, name: "Drama" }, { id: 35, name: "Comedy" }];

const listItem = (id: number, title: string, overview: string) => ({
  id,
  title,
  poster_path: null,
  backdrop_path: null,
  release_date: "2020-01-01",
  original_title: `Original ${id}`,
  original_language: "en",
  vote_average: 8,
  vote_count: 100,
  overview,
  genre_ids: [18],
  popularity: 10,
});

const detailBase = (id: number, title: string, overview: string) => ({
  id,
  title,
  original_title: `Original ${id}`,
  original_language: "en",
  poster_path: null,
  backdrop_path: null,
  release_date: "2020-01-01",
  vote_average: 8,
  vote_count: 100,
  runtime: 100,
  overview,
  tagline: "English tagline",
  production_countries: [],
  budget: 0,
  revenue: 0,
  genres: [{ id: 18, name: "Drama" }],
});

const detailFixture = (id: number, language: string | null) => {
  const kind = filmKinds.get(id) ?? "missing";
  if (kind === "failing") return new Response("not found", { status: 404 });
  if (kind === "foreignMixed") {
    if (language === "ja") {
      return Response.json({
        ...detailBase(id, "千と千尋の神隠し", "千尋の物語"),
        original_title: "千と千尋の神隠し",
        original_language: "ja",
        tagline: "千尋",
      });
    }
    return Response.json({
      ...detailBase(id, "Mixed Foreign Film", "English overview"),
      original_title: "千と千尋の神隠し",
      original_language: "ja",
      translations: {
        translations: [
          {
            iso_639_1: "tr",
            iso_3166_1: "TR",
            language: "tr-TR",
            data: { title: "Ruhların Kaçışı", overview: "千尋の物語", tagline: "千尋" },
          },
        ],
      },
    });
  }
  if (kind === "foreignFallback") {
    return Response.json({
      ...detailBase(id, "Foreign Fallback Film", "English foreign overview"),
      original_title: "千と千尋の神隠し",
      original_language: "ja",
      translations: {
        translations: [
          {
            iso_639_1: "tr",
            iso_3166_1: "TR",
            language: "tr-TR",
            data: { title: "千と千尋の神隠し", overview: "千尋の物語", tagline: "千尋" },
          },
        ],
      },
    });
  }
  if (kind === "translated") {
    return Response.json({
      ...detailBase(id, `English Film ${id}`, "English overview"),
      translations: {
        translations: [
          {
            iso_639_1: "tr",
            iso_3166_1: "TR",
            language: "tr-TR",
            data: {
              title: `Türkçe Film ${id}`,
              overview: "Türkçe film özeti",
              tagline: "Türkçe slogan",
            },
          },
        ],
      },
    });
  }
  return Response.json({
    ...detailBase(id, `English Film ${id}`, "English overview"),
    translations: { translations: [] },
  });
};

const searchFixture = (query: string, language: string | null) => {
  if (query === "locale-film-translated") {
    return language === "tr-TR"
      ? { title: "Türkçe Arama", overview: "Türkçe arama özeti", originalTitle: "Original", originalLanguage: "en" }
      : { title: "English Search", overview: "English search overview", originalTitle: "Original", originalLanguage: "en" };
  }
  if (query === "locale-film-missing") {
    return { title: "English Missing", overview: "English missing overview", originalTitle: "Original", originalLanguage: "en" };
  }
  if (query === "locale-film-foreign") {
    if (language === "tr-TR" || language === "ja") {
      return { title: "千と千尋の神隠し", overview: "千尋の物語", originalTitle: "千と千尋の神隠し", originalLanguage: "ja" };
    }
    return { title: "Spirited Away", overview: "English foreign overview", originalTitle: "千と千尋の神隠し", originalLanguage: "ja" };
  }
  if (query === "locale-film-foreign-translated") {
    if (language === "tr-TR") {
      return { title: "Türkçe Yabancı", overview: "Türkçe yabancı özet", originalTitle: "千と千尋の神隠し", originalLanguage: "ja" };
    }
    if (language === "ja") {
      return { title: "千と千尋の神隠し", overview: "千尋の物語", originalTitle: "千と千尋の神隠し", originalLanguage: "ja" };
    }
    return { title: "Spirited Away", overview: "English foreign overview", originalTitle: "千と千尋の神隠し", originalLanguage: "ja" };
  }
  return null;
};

export const tmdb = installTmdbFetchMock((url) => {
  const language = url.searchParams.get("language");
  if (url.pathname === "/3/genre/movie/list") {
    return Response.json({ genres: genresFor(language) });
  }
  if (url.pathname === "/3/watch/providers/movie") {
    return Response.json({
      results: [
        {
          provider_id: 7,
          provider_name: language === "tr-TR" ? "TR Yayın" : "English Stream",
          logo_path: null,
          display_priority: 1,
        },
      ],
    });
  }
  if (url.pathname === "/3/search/movie") {
    const fixture = searchFixture(url.searchParams.get("query") ?? "", language);
    if (!fixture) return Response.json({ results: [] });
    return Response.json({
      results: [
        {
          id: 883420,
          title: fixture.title,
          poster_path: null,
          release_date: "2020-01-01",
          overview: fixture.overview,
          popularity: 10,
          original_title: fixture.originalTitle,
          original_language: fixture.originalLanguage,
        },
      ],
    });
  }
  if (url.pathname === "/3/movie/now_playing") {
    return Response.json({
      results: [
        listItem(
          883411,
          language === "tr-TR" ? "Türkçe Vizyonda" : "English Now Playing",
          language === "tr-TR" ? "Türkçe vizyon özeti" : "English now playing overview",
        ),
      ],
    });
  }
  if (url.pathname === "/3/trending/movie/week") {
    return Response.json({
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: [
        listItem(
          883412,
          language === "tr-TR" ? "Türkçe Trend" : "English Trend",
          language === "tr-TR" ? "Türkçe trend özeti" : "English trend overview",
        ),
      ],
    });
  }
  if (url.pathname === "/3/discover/movie") {
    return Response.json({
      page: 1,
      total_pages: 1,
      total_results: 2,
      results: [
        listItem(
          archiveTranslatedId,
          language === "tr-TR" ? "Türkçe Arşiv" : "English Archive",
          language === "tr-TR" ? "Türkçe arşiv özeti" : "English archive overview",
        ),
        listItem(
          archiveMissingId,
          "English Archive Two",
          "English archive overview two",
        ),
      ],
    });
  }
  const movieMatch = /^\/3\/movie\/(\d+)(?:\/(.*))?$/.exec(url.pathname);
  if (movieMatch) {
    const id = Number(movieMatch[1]);
    const sub = movieMatch[2];
    if (sub === "credits") return Response.json({ cast: [], crew: [] });
    if (sub === "recommendations" || sub === "similar") {
      return Response.json({
        page: 1,
        total_pages: 1,
        total_results: 1,
        results: [
          listItem(
            id + 1000,
            language === "tr-TR" ? `Türkçe Benzer ${id}` : `English Similar ${id}`,
            language === "tr-TR" ? "Türkçe benzer özet" : "English similar overview",
          ),
        ],
      });
    }
    if (sub === "watch/providers") {
      return Response.json({
        results: {
          US: {
            link: "https://example.test/watch",
            flatrate: [
              {
                provider_id: 7,
                provider_name: "English Stream",
                logo_path: null,
                display_priority: 1,
              },
            ],
          },
        },
      });
    }
    if (sub === undefined) return detailFixture(id, language);
  }
  return new Response("not found", { status: 404 });
});

