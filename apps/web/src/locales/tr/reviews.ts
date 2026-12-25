import type { WidenStrings } from "../types";
import type { enReviews } from "../en/reviews";

export const trReviews = {
  chooser: {
    closeAria: "İnceleme seçiciyi kapat",
    pickTitle: "Düzenlenecek incelemeyi seç",
    editOwnFrom: "{{date}} tarihli incelemeni düzenle",
    editExisting: "Mevcut bir incelemeyi düzenle ({{number}})",
  },
  editDialog: {
    closeAria: "İncelemeyi düzenleme penceresini kapat",
    title: "İNCELEMEYİ DÜZENLE",
    reviewAria: "İnceleme",
    cancel: "iptal",
    saving: "kaydediliyor",
    save: "kaydet",
    error: "İnceleme güncellenemedi.",
  },
  toasts: {
    likeError: "Bu inceleme beğenilemedi",
    unlikeError: "İnceleme beğenisi kaldırılamadı",
  },
} as const satisfies WidenStrings<typeof enReviews>;
