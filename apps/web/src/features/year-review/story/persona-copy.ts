import { translate, type TranslationKey } from "@/features/locale/i18n";
import type { YearReview } from "@/features/year-review/api";
import { formatDecade } from "../year-review-model";
import { formatNumber } from "@/lib/format-locale";

type PersonaId = NonNullable<YearReview["persona"]>["id"];

export type PersonaCopySource = {
  persona: NonNullable<YearReview["persona"]>;
  totals: YearReview["totals"];
  viewingAge: YearReview["viewingAge"];
  pre1980Share: YearReview["pre1980Share"];
  longestStreak: YearReview["longestStreak"];
  distinctGenres: number;
  distinctDirectors: number;
  reviewsCount: number;
  listsCreated: number;
  ratings: YearReview["ratings"];
};

type PersonaKeys = {
  name: TranslationKey;
  shortName: TranslationKey;
  tagline: TranslationKey;
};

const PERSONA_IDS: PersonaId[] = [
  "time-traveller",
  "completionist",
  "rewatcher",
  "marathoner",
  "curator",
  "critic",
  "romantic",
  "explorer",
  "devotee",
];

const PERSONA_KEYS: Record<PersonaId, PersonaKeys> = {
  "time-traveller": {
    name: "yearReviewStory.persona.personas.timeTraveller.name",
    shortName: "yearReviewStory.persona.personas.timeTraveller.shortName",
    tagline: "yearReviewStory.persona.personas.timeTraveller.tagline",
  },
  completionist: {
    name: "yearReviewStory.persona.personas.completionist.name",
    shortName: "yearReviewStory.persona.personas.completionist.shortName",
    tagline: "yearReviewStory.persona.personas.completionist.tagline",
  },
  rewatcher: {
    name: "yearReviewStory.persona.personas.rewatcher.name",
    shortName: "yearReviewStory.persona.personas.rewatcher.shortName",
    tagline: "yearReviewStory.persona.personas.rewatcher.tagline",
  },
  marathoner: {
    name: "yearReviewStory.persona.personas.marathoner.name",
    shortName: "yearReviewStory.persona.personas.marathoner.shortName",
    tagline: "yearReviewStory.persona.personas.marathoner.tagline",
  },
  curator: {
    name: "yearReviewStory.persona.personas.curator.name",
    shortName: "yearReviewStory.persona.personas.curator.shortName",
    tagline: "yearReviewStory.persona.personas.curator.tagline",
  },
  critic: {
    name: "yearReviewStory.persona.personas.critic.name",
    shortName: "yearReviewStory.persona.personas.critic.shortName",
    tagline: "yearReviewStory.persona.personas.critic.tagline",
  },
  romantic: {
    name: "yearReviewStory.persona.personas.romantic.name",
    shortName: "yearReviewStory.persona.personas.romantic.shortName",
    tagline: "yearReviewStory.persona.personas.romantic.tagline",
  },
  explorer: {
    name: "yearReviewStory.persona.personas.explorer.name",
    shortName: "yearReviewStory.persona.personas.explorer.shortName",
    tagline: "yearReviewStory.persona.personas.explorer.tagline",
  },
  devotee: {
    name: "yearReviewStory.persona.personas.devotee.name",
    shortName: "yearReviewStory.persona.personas.devotee.shortName",
    tagline: "yearReviewStory.persona.personas.devotee.tagline",
  },
};

const whole = (value: number) => formatNumber(value);

const percent = (share: number) =>
  formatNumber(share, { style: "percent", maximumFractionDigits: 0 });

const decimal = (value: number) =>
  formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const curatorClauses = (source: PersonaCopySource) => ({
  reviews: translate(
    source.reviewsCount === 1
      ? "yearReviewStory.persona.personas.curator.reviewOne"
      : "yearReviewStory.persona.personas.curator.reviewMany",
    { formatted: whole(source.reviewsCount) },
  ),
  lists: translate(
    source.listsCreated === 1
      ? "yearReviewStory.persona.personas.curator.listOne"
      : "yearReviewStory.persona.personas.curator.listMany",
    { formatted: whole(source.listsCreated) },
  ),
});

const describePersona = (source: PersonaCopySource): string => {
  const { persona, totals, ratings } = source;
  switch (persona.id) {
    case "time-traveller":
      return translate("yearReviewStory.persona.personas.timeTraveller.description", {
        viewingAge: formatNumber(source.viewingAge ?? 0, { useGrouping: false }),
        pre1980Share: percent(source.pre1980Share ?? 0),
      });
    case "completionist":
      return translate("yearReviewStory.persona.personas.completionist.description", {
        series: whole(totals.series),
        episodes: whole(totals.episodes),
      });
    case "rewatcher":
      return translate("yearReviewStory.persona.personas.rewatcher.description", {
        rewatchShare: percent(totals.logs > 0 ? totals.rewatchLogs / totals.logs : 0),
      });
    case "marathoner":
      return translate("yearReviewStory.persona.personas.marathoner.description", {
        logs: whole(totals.logs),
        hours: whole(totals.hoursWatched),
        days: whole(source.longestStreak?.days ?? 0),
      });
    case "curator":
      return translate("yearReviewStory.persona.personas.curator.description", curatorClauses(source));
    case "critic": {
      const delta = Math.abs((ratings.average ?? 0) - (ratings.communityAverage ?? 0));
      return translate("yearReviewStory.persona.personas.critic.description", {
        delta: decimal(delta),
      });
    }
    case "romantic":
      if (ratings.average === null || ratings.communityAverage === null) {
        return translate("yearReviewStory.persona.personas.romantic.fallback");
      }
      return translate("yearReviewStory.persona.personas.romantic.description", {
        average: decimal(ratings.average),
        community: decimal(ratings.communityAverage),
      });
    case "explorer":
      return translate("yearReviewStory.persona.personas.explorer.description", {
        genres: whole(source.distinctGenres),
        directors: whole(source.distinctDirectors),
      });
    case "devotee":
      return translate("yearReviewStory.persona.personas.devotee.description", {
        logs: whole(totals.logs),
        hours: whole(totals.hoursWatched),
      });
  }
};

const DECADE_TRAIT = /^(\d{4})s$/;
const AVERAGE_TRAIT = /^(\d+(?:\.\d+)?) avg$/;

const personaIdForTrait = (trait: string): PersonaId | null => {
  const match = PERSONA_IDS.find(
    (id) => translate(PERSONA_KEYS[id].shortName, undefined, "en") === trait,
  );
  return match ?? null;
};

const localizeTrait = (trait: string): string => {
  const decade = DECADE_TRAIT.exec(trait);
  if (decade?.[1]) {
    return formatDecade(Number(decade[1]));
  }
  const average = AVERAGE_TRAIT.exec(trait);
  if (average?.[1]) {
    return translate("yearReviewStory.persona.traits.average", {
      rating: decimal(Number(average[1])),
    });
  }
  const personaId = personaIdForTrait(trait);
  if (personaId) return translate(PERSONA_KEYS[personaId].shortName);
  return trait;
};

export type LocalizedPersonaCopy = {
  name: string;
  tagline: string;
  description: string;
  traits: string[];
};

export const localizedPersona = (source: PersonaCopySource): LocalizedPersonaCopy => {
  const keys = PERSONA_KEYS[source.persona.id];
  return {
    name: translate(keys.name),
    tagline: translate(keys.tagline),
    description: describePersona(source),
    traits: source.persona.traits.map(localizeTrait),
  };
};
