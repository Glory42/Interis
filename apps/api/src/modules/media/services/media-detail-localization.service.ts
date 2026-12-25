import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { getOriginalLanguageVerificationCode } from "../../../infrastructure/tmdb/tmdb-locale.helper";
import type { MediaType } from "../constants/media-type.constant";
import {
  resolveLocalizedDetailText,
  type DetailLocalizedText,
} from "../helpers/media-detail-translation.helper";
import { mediaTranslationKey } from "../helpers/media-translation.helper";
import { MediaTranslationService } from "./media-translation.service";

type TmdbTranslationFields = {
  title?: string | null;
  overview?: string | null;
  tagline?: string | null;
};

export class MediaDetailLocalizationService {
  // Detail reads prefer the TMDB translations block from gather, fall back to
  // the cached DB overlay when that block is absent (e.g. TMDB failed), and
  // verify localized fields against the original-language detail when needed.
  static async resolve(input: {
    mediaType: MediaType;
    tmdbId: number;
    locale: Locale;
    english: {
      title: string;
      overview: string | null;
      tagline: string | null;
      originalTitle: string | null;
      originalLanguage: string | null;
    };
    tmdbTranslations?: Partial<Record<Locale, TmdbTranslationFields>> | null;
    fetchOriginalDetails?: (
      language: string,
    ) => Promise<TmdbTranslationFields | null>;
  }): Promise<DetailLocalizedText> {
    const tmdbLocalized = input.tmdbTranslations?.[input.locale] ?? null;
    let localized = tmdbLocalized;
    if (!localized) {
      const overlays = await MediaTranslationService.loadMany(input.locale, [
        { mediaType: input.mediaType, tmdbId: input.tmdbId },
      ]);
      localized =
        overlays.get(
          mediaTranslationKey(input.mediaType, input.tmdbId, input.locale),
        ) ?? null;
    }

    let original: TmdbTranslationFields | null = null;
    if (
      input.locale !== DEFAULT_LOCALE &&
      localized &&
      input.english.originalLanguage &&
      input.fetchOriginalDetails
    ) {
      const verificationCode = getOriginalLanguageVerificationCode(
        input.english.originalLanguage,
        input.locale,
      );
      if (verificationCode) {
        original = await input.fetchOriginalDetails(verificationCode).catch(
          () => null,
        );
      }
    }

    return resolveLocalizedDetailText({
      locale: input.locale,
      english: {
        title: input.english.title,
        overview: input.english.overview,
        tagline: input.english.tagline,
      },
      localized,
      originalTitle:
        original?.title?.trim() || input.english.originalTitle || null,
      originalOverview: original?.overview ?? null,
      originalTagline: original?.tagline ?? null,
      originalLanguage: input.english.originalLanguage,
    });
  }
}
