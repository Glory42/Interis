import { fetchTMDB } from "./base-client";
import { TMDBSeriesDetailSchema } from "./dto/tv-response.dto";
import type { TMDBSeriesDetail } from "./dto/tv-response.dto";

export const fetchSeriesDetailRaw = async (
  tmdbId: number,
  language: string,
  includeTranslations: boolean,
) => {
  const data = await fetchTMDB(
    `/tv/${tmdbId}?language=${encodeURIComponent(language)}${includeTranslations ? "&append_to_response=translations" : ""}`,
  );
  const { translations, ...detail } = TMDBSeriesDetailSchema.parse(data);
  return { detail, translations };
};

export const mergeLocalizedSeasonNames = (
  englishSeasons: TMDBSeriesDetail["seasons"],
  localizedSeasons: TMDBSeriesDetail["seasons"],
): TMDBSeriesDetail["seasons"] => {
  const localizedNameBySeasonNumber = new Map<number, string>();
  for (const season of localizedSeasons) {
    const name = season.name.trim();
    if (name.length > 0) {
      localizedNameBySeasonNumber.set(season.season_number, name);
    }
  }
  return englishSeasons.map((season) => {
    const localizedName = localizedNameBySeasonNumber.get(season.season_number);
    return localizedName ? { ...season, name: localizedName } : season;
  });
};
