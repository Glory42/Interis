import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type {
  YearReview,
  YearReviewPersonaId,
} from "../../year-review/types/year-review.types";

type Persona = NonNullable<YearReview["persona"]>;

const PERSONA_COPY: Record<
  YearReviewPersonaId,
  { name: string; shortName: string; tagline: string }
> = {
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
};

const EN_SHORT_NAMES: Record<string, YearReviewPersonaId> = {
  "Time Traveller": "time-traveller",
  Completionist: "completionist",
  Rewatcher: "rewatcher",
  Marathoner: "marathoner",
  Curator: "curator",
  Critic: "critic",
  Romantic: "romantic",
  Explorer: "explorer",
  Devotee: "devotee",
};

const intlLocale = (locale: Locale) => (locale === "tr" ? "tr-TR" : "en-US");
const whole = (value: number, locale: Locale) =>
  new Intl.NumberFormat(intlLocale(locale)).format(value);
const decimal = (value: number, locale: Locale) =>
  new Intl.NumberFormat(intlLocale(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
const percent = (value: number, locale: Locale) =>
  new Intl.NumberFormat(intlLocale(locale), {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value);

const describe = (id: YearReviewPersonaId, recap: YearReview, locale: Locale): string => {
  switch (id) {
    case "time-traveller":
      return `Medyan izlediğin filmin çıkış yılı ${String(recap.viewingAge ?? 0)}. İzlediklerinin ${percent(recap.pre1980Share ?? 0, locale)} kadarı 1980 öncesi yapılmıştı.`;
    case "completionist":
      return `${whole(recap.totals.series, locale)} dizi, ${whole(recap.totals.episodes, locale)} bölüm. Bir hikâyeyi yarım bırakmazsın.`;
    case "rewatcher":
      return `Kayıtlarının ${percent(recap.totals.logs > 0 ? recap.totals.rewatchLogs / recap.totals.logs : 0, locale)} kadarı tekrar izlemeydi. Konfor da geçerli bir türdür.`;
    case "marathoner":
      return `${whole(recap.totals.logs, locale)} kayıt, ${whole(recap.totals.hoursWatched, locale)} saat, ${whole(recap.longestStreak?.days ?? 0, locale)} günlük seri. Jenerik aktı ve yeniden oynat'a bastın.`;
    case "curator":
      return `${whole(recap.reviews.count, locale)} inceleme, ${whole(recap.listsCreated, locale)} liste. Bir yıllık izlemeyi başkalarının okuyabileceği bir şeye dönüştürürsün.`;
    case "critic": {
      const delta = Math.abs((recap.ratings.average ?? 0) - (recap.ratings.communityAverage ?? 0));
      return `Salonun ortalamasının ${decimal(delta, locale)} altında puan verdin. Notların var ve onları yazdın.`;
    }
    case "romantic":
      if (recap.ratings.average === null || recap.ratings.communityAverage === null) {
        return "Kalbinle seçiyorsun.";
      }
      return `Senin ortalaman ${decimal(recap.ratings.average, locale)}, topluluğun ortalaması ${decimal(recap.ratings.communityAverage, locale)}. Kalbinle seçiyorsun.`;
    case "explorer":
      return `${whole(recap.distinctGenres, locale)} tür, ${whole(recap.distinctDirectors, locale)} yönetmen. Kanal değiştirmeyi sürdürdün.`;
    case "devotee":
      return `${whole(recap.totals.logs, locale)} kayıt, ${whole(recap.totals.hoursWatched, locale)} saat ve adını bilen bir koltuk.`;
  }
};

const DECADE_TRAIT = /^(\d{4})s$/;
const AVERAGE_TRAIT = /^(\d+(?:\.\d+)?) avg$/;
const FRONT_SUFFIX_DIGITS = new Set([0, 2, 5, 7, 8]);

const localizeTrait = (trait: string, locale: Locale): string => {
  const decade = DECADE_TRAIT.exec(trait);
  if (decade?.[1]) {
    const year = Number(decade[1]);
    const suffix = FRONT_SUFFIX_DIGITS.has(Math.floor((year % 100) / 10)) ? "ler" : "lar";
    return `${year}'${suffix}`;
  }
  const average = AVERAGE_TRAIT.exec(trait);
  if (average?.[1]) {
    return `${decimal(Number(average[1]), locale)} ort.`;
  }
  const personaId = EN_SHORT_NAMES[trait];
  return personaId ? PERSONA_COPY[personaId].shortName : trait;
};

// Same Turkish persona copy the web story uses; English keeps the API output.
export const localizedRecapPersona = (
  recap: YearReview,
  locale: Locale = DEFAULT_LOCALE,
): Persona | null => {
  const persona = recap.persona;
  if (!persona) return null;
  if (locale === "en") return persona;
  const copy = PERSONA_COPY[persona.id];
  return {
    ...persona,
    name: copy.name,
    tagline: copy.tagline,
    description: describe(persona.id, recap, locale),
    traits: persona.traits.map((trait) => localizeTrait(trait, locale)),
  };
};
