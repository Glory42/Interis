import type { WidenStrings } from "../types";
import type { enLegal } from "../en/legal";

export const trLegal = {
  head: {
    title: "Yasal · Interis",
    description:
      "Interis gizlilik politikası, hizmet koşulları, çerez politikası ve KVKK aydınlatma metni.",
  },
  routeError: {
    title: "Yasal belge kullanılamıyor",
  },
  index: {
    title: "Yasal belgeler",
    description:
      "Gizlilik Politikası, Hizmet Koşulları, Çerez Politikası ve KVKK aydınlatma metinlerinin İngilizce ve Türkçe yayınlanmış sürümleri.",
    englishHeading: "İngilizce belgeler",
    turkishHeading: "Türkçe belgeler",
  },
  page: {
    languageEnglish: "İngilizce",
    languageTurkish: "Türkçe",
    metaLine:
      "{{language}} · Yasal · Sürüm {{version}} · Yürürlük {{effectiveDate}}",
    contents: "İçindekiler",
    contact: "İletişim",
    related: "İlgili belgeler",
  },
} as const satisfies WidenStrings<typeof enLegal>;
