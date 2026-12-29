import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { personaCopyForLocale } from "@interis/core";
import type { InterisWrap } from "../../interis-wrap/types/interis-wrap.types";

type Persona = NonNullable<InterisWrap["persona"]>;

// English cards keep the server persona object; Turkish copy and trait rules
// come from @interis/core so story slides and share cards share one source.
export const localizedRecapPersona = (
  recap: InterisWrap,
  locale: Locale = DEFAULT_LOCALE,
): Persona | null => {
  const persona = recap.persona;
  if (!persona) return null;
  if (locale === DEFAULT_LOCALE) return persona;
  const copy = personaCopyForLocale(
    {
      persona,
      totals: recap.totals,
      viewingAge: recap.viewingAge,
      pre1980Share: recap.pre1980Share,
      longestStreak: recap.longestStreak,
      distinctGenres: recap.distinctGenres,
      distinctDirectors: recap.distinctDirectors,
      reviewsCount: recap.reviews.count,
      listsCreated: recap.listsCreated,
      ratings: recap.ratings,
    },
    locale,
  );
  return {
    ...persona,
    name: copy.name,
    tagline: copy.tagline,
    description: copy.description,
    traits: copy.traits,
  };
};
