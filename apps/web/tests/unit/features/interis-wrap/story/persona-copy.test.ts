import { describe, expect, it } from "vitest";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import type { InterisWrap } from "@/features/interis-wrap/api";
import {
  localizedPersona,
  type PersonaCopySource,
} from "@/features/interis-wrap/story/persona-copy";
import { fullYear } from "../interis-wrap-fixtures";

type PersonaId = NonNullable<InterisWrap["persona"]>["id"];

const sourceFor = (id: PersonaId, traits?: string[]): PersonaCopySource => {
  const base = fullYear();
  const persona = {
    ...base.persona!,
    id,
    traits: traits ?? base.persona!.traits,
  };
  return {
    persona,
    totals: base.totals,
    viewingAge: base.viewingAge,
    pre1980Share: base.pre1980Share,
    longestStreak: base.longestStreak,
    distinctGenres: base.distinctGenres,
    distinctDirectors: base.distinctDirectors,
    reviewsCount: base.reviews.count,
    listsCreated: base.listsCreated,
    ratings: base.ratings,
  };
};

const EN_NAMES: Record<PersonaId, string> = {
  "time-traveller": "The Time Traveller",
  completionist: "The Completionist",
  rewatcher: "The Rewatcher",
  marathoner: "The Marathoner",
  curator: "The Curator",
  critic: "The Critic",
  romantic: "The Romantic",
  explorer: "The Explorer",
  devotee: "The Devotee",
};

const EN_TAGLINES: Record<PersonaId, string> = {
  "time-traveller": "You spent the year in the past. It looked better there.",
  completionist: "One more episode. You said that more than once.",
  rewatcher: "You know what you like. You went back to check.",
  marathoner: "Sleep is a post-credits scene.",
  curator: "You don't just watch. You arrange.",
  critic: "You have notes. You wrote them down.",
  romantic: "You lead with your heart.",
  explorer: "No two nights the same.",
  devotee: "A steady year at the movies.",
};

const EN_DESCRIPTIONS: Record<PersonaId, string> = {
  "time-traveller":
    "Your median watch was released in 1999. 10% of what you watched was made before 1980.",
  completionist: "18 series, 210 episodes. You do not leave a story half-told.",
  rewatcher: "5% of your logs were rewatches. Comfort is a valid genre.",
  marathoner:
    "171 logs, 351 hours, a 6-day streak. The credits rolled and you pressed play again.",
  curator:
    "31 reviews, 3 lists. You turn a year of watching into something other people can read.",
  critic: "You rated 0.7 below the room. You have notes, and you wrote them down.",
  romantic:
    "You averaged 7.8 while the community averaged 7.1. You lead with your heart.",
  explorer: "2 genres, 1 directors. You kept changing the channel.",
  devotee: "171 logs, 351 hours, and a seat that knew your name.",
};

const TR_NAMES: Record<PersonaId, string> = {
  "time-traveller": "Zaman Yolcusu",
  completionist: "Tamamlayıcı",
  rewatcher: "Tekrar İzleyen",
  marathoner: "Maratoncu",
  curator: "Küratör",
  critic: "Eleştirmen",
  romantic: "Romantik",
  explorer: "Kaşif",
  devotee: "Adanmış",
};

const TR_DESCRIPTIONS: Record<PersonaId, string> = {
  "time-traveller":
    "Medyan izlediğin filmin çıkış yılı 1999. İzlediklerinin %10 kadarı 1980 öncesi yapılmıştı.",
  completionist: "18 dizi, 210 bölüm. Bir hikâyeyi yarım bırakmazsın.",
  rewatcher: "Kayıtlarının %5 kadarı tekrar izlemeydi. Konfor da geçerli bir türdür.",
  marathoner:
    "171 kayıt, 351 saat, 6 günlük seri. Jenerik aktı ve yeniden oynat'a bastın.",
  curator:
    "31 inceleme, 3 liste. Bir yıllık izlemeyi başkalarının okuyabileceği bir şeye dönüştürürsün.",
  critic:
    "Salonun ortalamasının 0,7 altında puan verdin. Notların var ve onları yazdın.",
  romantic:
    "Senin ortalaman 7,8, topluluğun ortalaması 7,1. Kalbinle seçiyorsun.",
  explorer: "2 tür, 1 yönetmen. Kanal değiştirmeyi sürdürdün.",
  devotee: "171 kayıt, 351 saat ve adını bilen bir koltuk.",
};

const PERSONA_IDS = Object.keys(EN_NAMES) as PersonaId[];

describe("localizedPersona", () => {
  it("keeps English name, tagline, description and traits equal to the server copy", () => {
    setActiveLocale("en", { persist: false });
    for (const id of PERSONA_IDS) {
      const copy = localizedPersona(sourceFor(id));
      expect(copy.name).toBe(EN_NAMES[id]);
      expect(copy.tagline).toBe(EN_TAGLINES[id]);
      expect(copy.description).toBe(EN_DESCRIPTIONS[id]);
    }
    expect(localizedPersona(sourceFor("time-traveller")).traits).toEqual([
      "1990s",
      "Drama",
      "Rewatcher",
      "7.8 avg",
    ]);
  });

  it("localizes every persona name, description and trait in Turkish", () => {
    setActiveLocale("tr", { persist: false });
    for (const id of PERSONA_IDS) {
      const copy = localizedPersona(sourceFor(id));
      expect(copy.name).toBe(TR_NAMES[id]);
      expect(copy.description).toBe(TR_DESCRIPTIONS[id]);
    }
    const copy = localizedPersona(sourceFor("time-traveller"));
    expect(copy.tagline).toBe("Yılı geçmişte geçirdin. Orada daha güzeldi.");
    expect(copy.traits).toEqual(["1990'lar", "Drama", "Tekrar İzleyen", "7,8 ort."]);
  });

  it("localizes secondary persona traits, decades and averages while keeping unknown traits", () => {
    setActiveLocale("tr", { persist: false });
    const copy = localizedPersona(
      sourceFor("critic", ["2000s", "Drama", "Curator", "8.0 avg"]),
    );
    expect(copy.traits).toEqual(["2000'ler", "Drama", "Küratör", "8,0 ort."]);
  });
});
