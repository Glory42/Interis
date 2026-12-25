import type { WidenStrings } from "../types";
import type { enLegal } from "../en/legal";

export const trLegal = {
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
