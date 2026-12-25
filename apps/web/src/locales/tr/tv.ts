import type { WidenStrings } from "../types";
import type { enTv } from "../en/tv";

export const trTv = {
  kindLabel: "Diziler",
  yearUnknown: "Yıl bilinmiyor",
  media: {
    posterAlt: "{{title}} posteri",
    seasonFallback: "Sezon {{number}}",
    episodeFallback: "Bölüm {{number}}",
    episodeOf: "{{total}} bölümden {{number}}. bölüm",
    episodesWatchedAria: "{{total}} bölümden {{watched}} bölüm izlendi",
  },
  actions: {
    like: "Beğen",
    review: "İncele",
    watched: "İzlendi",
    markWatched: "İzlendi işaretle",
    marking: "İşaretleniyor…",
    markWatchedAria: "{{title}} {{code}} bölümünü izlendi olarak işaretle",
    deleteReview: "İncelemeyi sil",
  },
  toasts: {
    seriesError: "Bu dizi güncellenemedi",
    seasonError: "Bu sezon güncellenemedi",
    episodeError: "Bu bölüm güncellenemedi",
    markThroughError: "Bu bölümlere kadar izlendi işaretlenemedi",
  },
  validation: {
    atLeastOneInteraction: "En az bir etkileşim alanı gerekli",
  },
} as const satisfies WidenStrings<typeof enTv>;
