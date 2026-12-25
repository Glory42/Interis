import type { WidenStrings } from "../types";
import type { enReviews } from "../en/reviews";

export const trReviews = {
  chooser: {
    closeAria: "İnceleme seçiciyi kapat",
    pickTitle: "Düzenlenecek incelemeyi seç",
    editOwnFrom: "{{date}} tarihli incelemeni düzenle",
    editExisting: "Mevcut bir incelemeyi düzenle ({{number}})",
  },
} as const satisfies WidenStrings<typeof enReviews>;
