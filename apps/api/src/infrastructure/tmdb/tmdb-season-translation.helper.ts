import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  getOriginalLanguageVerificationCode,
  isLanguageForLocale,
  normalizeLanguageCode,
  trimTranslatedText,
} from "./tmdb-locale.helper";
import { resolveLocalizedField } from "./tmdb-translation.helper";

type SeasonTextFields = {
  name?: string | null;
  overview?: string | null;
};

type EpisodeTextFields = SeasonTextFields & {
  id?: number;
  episode_number?: number;
  original_name?: string | null;
  original_title?: string | null;
};

type SeasonWithEpisodes<TEpisode extends EpisodeTextFields> = SeasonTextFields & {
  episodes: TEpisode[];
};

const episodeKey = (episode: EpisodeTextFields): string =>
  episode.id !== undefined ? `id:${episode.id}` : `episode:${episode.episode_number ?? ""}`;

export const englishSeasonWithFallback = <
  TEpisode extends EpisodeTextFields,
  TSeason extends SeasonWithEpisodes<TEpisode>,
>(
  season: TSeason,
  translationFallback = true,
): TSeason & {
  translationFallback: boolean;
  episodes: Array<TEpisode & { translationFallback: boolean }>;
} => ({
  ...season,
  translationFallback,
  episodes: season.episodes.map((episode) => ({ ...episode, translationFallback })),
});

// Merges localized season and episode text over English, accepting Turkish only
// when it differs from both the English and (when original is neither en nor tr)
// the original-language response. Missing fields keep English and set the flag.
export const mergeLocalizedSeasonDetail = <
  TEpisode extends EpisodeTextFields,
  TSeason extends SeasonWithEpisodes<TEpisode>,
>(input: {
  localized: TSeason;
  english: TSeason;
  original?: TSeason | null;
  originalLanguage?: string | null;
  locale: Locale;
}): TSeason & { translationFallback: boolean; episodes: Array<TEpisode & { translationFallback: boolean }> } => {
  const originalLanguage = normalizeLanguageCode(input.originalLanguage);
  const requiresOriginalResponse =
    getOriginalLanguageVerificationCode(originalLanguage, input.locale) !== null;
  const resolveField = (inputField: {
    localized?: string | null;
    english?: string | null;
    original?: string | null;
  }) => {
    const localized = trimTranslatedText(inputField.localized);
    const english = trimTranslatedText(inputField.english);
    const original = trimTranslatedText(inputField.original);
    if (requiresOriginalResponse && original === null) {
      return {
        value: english,
        usedFallback: english !== null || localized !== null,
      };
    }
    return resolveLocalizedField({
      locale: input.locale,
      localized: inputField.localized,
      english: inputField.english,
      original,
      originalLanguage,
    });
  };
  const seasonName = resolveField({
    localized: input.localized.name,
    english: input.english.name,
    original: input.original?.name,
  });
  const seasonOverview = resolveField({
    localized: input.localized.overview,
    english: input.english.overview,
    original: input.original?.overview,
  });

  const localizedEpisodesByKey = new Map(
    input.localized.episodes.map((episode) => [episodeKey(episode), episode]),
  );
  const originalEpisodesByKey = new Map(
    (input.original?.episodes ?? []).map((episode) => [episodeKey(episode), episode]),
  );

  const episodes = input.english.episodes.map((englishEpisode) => {
    const key = episodeKey(englishEpisode);
    const localizedEpisode = localizedEpisodesByKey.get(key) ?? englishEpisode;
    const originalEpisode = originalEpisodesByKey.get(key);
    const name = resolveField({
      localized: localizedEpisode.name,
      english: englishEpisode.name,
      original: originalEpisode?.name,
    });
    let overview = resolveField({
      localized: localizedEpisode.overview,
      english: englishEpisode.overview,
      original: originalEpisode?.overview,
    });

    // A title that came back as the original-language fallback marks the whole
    // row as untranslated, so its overview is not surfaced as Turkish either.
    const localizedName = trimTranslatedText(localizedEpisode.name);
    const originalName = trimTranslatedText(originalEpisode?.name ?? localizedEpisode.original_name);
    const englishName = trimTranslatedText(englishEpisode.name);
    if (
      input.locale !== DEFAULT_LOCALE &&
      localizedName !== null &&
      originalName !== null &&
      localizedName === originalName &&
      !isLanguageForLocale(originalLanguage, input.locale) &&
      localizedName !== englishName
    ) {
      const englishOverview = trimTranslatedText(englishEpisode.overview);
      overview = {
        value: englishOverview,
        usedFallback: englishOverview !== null || overview.usedFallback,
      };
    }

    const mergedEpisode: TEpisode & { translationFallback: boolean } = {
      ...englishEpisode,
      ...localizedEpisode,
      translationFallback: name.usedFallback || overview.usedFallback,
    };
    Object.assign(mergedEpisode, {
      name: name.value ?? trimTranslatedText(englishEpisode.name) ?? "",
      overview: overview.value ?? trimTranslatedText(englishEpisode.overview) ?? "",
    });

    return mergedEpisode;
  });

  const mergedSeason: TSeason & {
    translationFallback: boolean;
    episodes: Array<TEpisode & { translationFallback: boolean }>;
  } = {
    ...input.english,
    ...input.localized,
    episodes,
    translationFallback: seasonName.usedFallback || seasonOverview.usedFallback,
  };
  Object.assign(mergedSeason, {
    name: seasonName.value ?? trimTranslatedText(input.english.name) ?? "",
    overview: seasonOverview.value ?? trimTranslatedText(input.english.overview) ?? "",
  });

  return mergedSeason;
};
