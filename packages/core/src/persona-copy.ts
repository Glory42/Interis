import {
  formatCopyDecimal,
  formatCopyNumber,
  formatCopyPercent,
  formatDecadeLabelForLocale,
  type CopyLocale,
} from "./copy-format";

export type PersonaCopyId =
  | "time-traveller"
  | "completionist"
  | "rewatcher"
  | "marathoner"
  | "curator"
  | "critic"
  | "romantic"
  | "explorer"
  | "devotee";

export const PERSONA_COPY_IDS: PersonaCopyId[] = [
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

export type PersonaCopySource = {
  persona: { id: PersonaCopyId; traits: readonly string[] };
  totals: {
    series: number;
    episodes: number;
    logs: number;
    rewatchLogs: number;
    hoursWatched: number;
  };
  viewingAge?: number | null;
  pre1980Share?: number | null;
  longestStreak?: { days: number } | null;
  distinctGenres: number;
  distinctDirectors: number;
  reviewsCount: number;
  listsCreated: number;
  ratings: { average: number | null; communityAverage: number | null };
};

export type LocalizedPersonaCopy = {
  name: string;
  tagline: string;
  description: string;
  traits: string[];
};

type PersonaDefinition = { name: string; shortName: string; tagline: string };

const PERSONA_COPY: Record<CopyLocale, Record<PersonaCopyId, PersonaDefinition>> = {
  en: {
    "time-traveller": {
      name: "The Time Traveller",
      shortName: "Time Traveller",
      tagline: "You spent the year in the past. It looked better there.",
    },
    completionist: {
      name: "The Completionist",
      shortName: "Completionist",
      tagline: "One more episode. You said that more than once.",
    },
    rewatcher: {
      name: "The Rewatcher",
      shortName: "Rewatcher",
      tagline: "You know what you like. You went back to check.",
    },
    marathoner: {
      name: "The Marathoner",
      shortName: "Marathoner",
      tagline: "Sleep is a post-credits scene.",
    },
    curator: {
      name: "The Curator",
      shortName: "Curator",
      tagline: "You don't just watch. You arrange.",
    },
    critic: {
      name: "The Critic",
      shortName: "Critic",
      tagline: "You have notes. You wrote them down.",
    },
    romantic: {
      name: "The Romantic",
      shortName: "Romantic",
      tagline: "You lead with your heart.",
    },
    explorer: {
      name: "The Explorer",
      shortName: "Explorer",
      tagline: "No two nights the same.",
    },
    devotee: {
      name: "The Devotee",
      shortName: "Devotee",
      tagline: "A steady year at the movies.",
    },
  },
  tr: {
    "time-traveller": {
      name: "Zaman Yolcusu",
      shortName: "Zaman Yolcusu",
      tagline: "Yılı geçmişte geçirdin. Orada daha güzeldi.",
    },
    completionist: {
      name: "Tamamlayıcı",
      shortName: "Tamamlayıcı",
      tagline: "Bir bölüm daha. Bunu bir kereden fazla söyledin.",
    },
    rewatcher: {
      name: "Tekrar İzleyen",
      shortName: "Tekrar İzleyen",
      tagline: "Neyi sevdiğini biliyorsun. Kontrol etmek için geri döndün.",
    },
    marathoner: {
      name: "Maratoncu",
      shortName: "Maratoncu",
      tagline: "Uyku, jenerik sonrası bir sahne.",
    },
    curator: {
      name: "Küratör",
      shortName: "Küratör",
      tagline: "Sadece izlemezsin. Düzenlersin.",
    },
    critic: {
      name: "Eleştirmen",
      shortName: "Eleştirmen",
      tagline: "Notların var. Ve onları yazdın.",
    },
    romantic: {
      name: "Romantik",
      shortName: "Romantik",
      tagline: "Kalbinle seçiyorsun.",
    },
    explorer: {
      name: "Kaşif",
      shortName: "Kaşif",
      tagline: "İki gece asla aynı değil.",
    },
    devotee: {
      name: "Adanmış",
      shortName: "Adanmış",
      tagline: "Sinemada istikrarlı bir yıl.",
    },
  },
};

const describePersona = (
  source: PersonaCopySource,
  locale: CopyLocale,
): string => {
  const { persona, totals, ratings } = source;
  const whole = (value: number) => formatCopyNumber(value, locale);
  const decimal = (value: number) => formatCopyDecimal(value, locale);
  const percent = (share: number) => formatCopyPercent(share, locale);
  const viewingAge = formatCopyNumber(source.viewingAge ?? 0, locale, {
    useGrouping: false,
  });
  const curatorClauses =
    locale === "tr"
      ? {
          reviews: `${whole(source.reviewsCount)} inceleme`,
          lists: `${whole(source.listsCreated)} liste`,
        }
      : {
          reviews: `${whole(source.reviewsCount)} ${source.reviewsCount === 1 ? "review" : "reviews"}`,
          lists: `${whole(source.listsCreated)} ${source.listsCreated === 1 ? "list" : "lists"}`,
        };

  switch (persona.id) {
    case "time-traveller":
      return locale === "tr"
        ? `Medyan izlediğin filmin çıkış yılı ${viewingAge}. İzlediklerinin ${percent(source.pre1980Share ?? 0)} kadarı 1980 öncesi yapılmıştı.`
        : `Your median watch was released in ${viewingAge}. ${percent(source.pre1980Share ?? 0)} of what you watched was made before 1980.`;
    case "completionist":
      return locale === "tr"
        ? `${whole(totals.series)} dizi, ${whole(totals.episodes)} bölüm. Bir hikâyeyi yarım bırakmazsın.`
        : `${whole(totals.series)} series, ${whole(totals.episodes)} episodes. You do not leave a story half-told.`;
    case "rewatcher": {
      const rewatchShare = percent(totals.logs > 0 ? totals.rewatchLogs / totals.logs : 0);
      return locale === "tr"
        ? `Kayıtlarının ${rewatchShare} kadarı tekrar izlemeydi. Konfor da geçerli bir türdür.`
        : `${rewatchShare} of your logs were rewatches. Comfort is a valid genre.`;
    }
    case "marathoner":
      return locale === "tr"
        ? `${whole(totals.logs)} kayıt, ${whole(totals.hoursWatched)} saat, ${whole(source.longestStreak?.days ?? 0)} günlük seri. Jenerik aktı ve yeniden oynat'a bastın.`
        : `${whole(totals.logs)} logs, ${whole(totals.hoursWatched)} hours, a ${whole(source.longestStreak?.days ?? 0)}-day streak. The credits rolled and you pressed play again.`;
    case "curator":
      return locale === "tr"
        ? `${curatorClauses.reviews}, ${curatorClauses.lists}. Bir yıllık izlemeyi başkalarının okuyabileceği bir şeye dönüştürürsün.`
        : `${curatorClauses.reviews}, ${curatorClauses.lists}. You turn a year of watching into something other people can read.`;
    case "critic": {
      const delta = Math.abs((ratings.average ?? 0) - (ratings.communityAverage ?? 0));
      return locale === "tr"
        ? `Salonun ortalamasının ${decimal(delta)} altında puan verdin. Notların var ve onları yazdın.`
        : `You rated ${decimal(delta)} below the room. You have notes, and you wrote them down.`;
    }
    case "romantic":
      if (ratings.average === null || ratings.communityAverage === null) {
        return locale === "tr" ? "Kalbinle seçiyorsun." : "You lead with your heart.";
      }
      return locale === "tr"
        ? `Senin ortalaman ${decimal(ratings.average)}, topluluğun ortalaması ${decimal(ratings.communityAverage)}. Kalbinle seçiyorsun.`
        : `You averaged ${decimal(ratings.average)} while the community averaged ${decimal(ratings.communityAverage)}. You lead with your heart.`;
    case "explorer":
      return locale === "tr"
        ? `${whole(source.distinctGenres)} tür, ${whole(source.distinctDirectors)} yönetmen. Kanal değiştirmeyi sürdürdün.`
        : `${whole(source.distinctGenres)} genres, ${whole(source.distinctDirectors)} directors. You kept changing the channel.`;
    case "devotee":
      return locale === "tr"
        ? `${whole(totals.logs)} kayıt, ${whole(totals.hoursWatched)} saat ve adını bilen bir koltuk.`
        : `${whole(totals.logs)} logs, ${whole(totals.hoursWatched)} hours, and a seat that knew your name.`;
  }
};

const DECADE_TRAIT = /^(\d{4})s$/;
const AVERAGE_TRAIT = /^(\d+(?:\.\d+)?) avg$/;

const personaIdForShortName = (trait: string): PersonaCopyId | null =>
  PERSONA_COPY_IDS.find((id) => PERSONA_COPY.en[id].shortName === trait) ?? null;

const localizeTrait = (trait: string, locale: CopyLocale): string => {
  const decade = DECADE_TRAIT.exec(trait);
  if (decade?.[1]) {
    return formatDecadeLabelForLocale(Number(decade[1]), locale);
  }
  const average = AVERAGE_TRAIT.exec(trait);
  if (average?.[1]) {
    const rating = formatCopyDecimal(Number(average[1]), locale);
    return locale === "tr" ? `${rating} ort.` : `${rating} avg`;
  }
  const personaId = personaIdForShortName(trait);
  return personaId ? PERSONA_COPY[locale][personaId].shortName : trait;
};

export const personaShortNameForLocale = (
  id: PersonaCopyId,
  locale: CopyLocale = "en",
): string => PERSONA_COPY[locale][id].shortName;

export const personaCopyForLocale = (
  source: PersonaCopySource,
  locale: CopyLocale = "en",
): LocalizedPersonaCopy => {
  const definition = PERSONA_COPY[locale][source.persona.id];
  return {
    name: definition.name,
    tagline: definition.tagline,
    description: describePersona(source, locale),
    traits: source.persona.traits.map((trait) => localizeTrait(trait, locale)),
  };
};
