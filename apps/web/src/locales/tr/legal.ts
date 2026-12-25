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
