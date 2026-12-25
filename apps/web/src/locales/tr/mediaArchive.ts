import type { WidenStrings } from "../types";
import type { enMediaArchive } from "../en/mediaArchive";

export const trMediaArchive = {
  loadingTitles: "Başlıklar yükleniyor",
  page: {
    countLine: "{{countLabel}} · kaydedildi, filtrelenmedi.",
    showMore: "Daha fazla göster",
    loadingMore: "Yükleniyor…",
  },
  filters: {
    showingPrefix: "Gösterilen: ",
    separator: ", ",
    languagePrefix: ", ",
    sentenceEnd: ".",
    everyGenreWord: "tüm türler",
    everyGenreLabel: "Tüm türler",
    anyLanguageWord: "tüm diller",
    allLanguages: "Tüm diller",
    periods: {
      allTime: "Tüm zamanlar",
      thisYear: "Bu yıl",
      last10Years: "Son 10 yıl",
      thisWeek: "Bu hafta",
      today: "Bugün",
    },
  },
  spotlight: {
    loading: "{{kind}} · {{mode}} yükleniyor",
    slate: "{{app}} · {{kind}} · {{mode}}",
    regionLabel: "{{kind}} {{mode}}",
    reel: "Makara {{position}}/{{total}}",
    reelWithRating: "Makara {{position}}/{{total}} · TMDB {{rating}}",
    showItem: "{{count}} içinden {{index}}. öğeyi göster",
  },
  card: {
    tmdbRating: "TMDB {{rating}}",
  },
} as const satisfies WidenStrings<typeof enMediaArchive>;
