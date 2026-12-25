import type { WidenStrings } from "../types";
import type { enTvArchive } from "../en/tvArchive";

export const trTvArchive = {
  head: {
    title: "Diziler · Interis",
    description:
      "Interis dizi arşivine tür, dil, dönem ve puana göre göz at.",
  },
  heading: "Diziler",
  sort: {
    trending: "Trend",
    firstAirDesc: "En yeni ilk yayın",
    firstAirAsc: "En eski ilk yayın",
    logsDesc: "En çok kaydedilen",
    ratingUserDesc: "En yüksek puan (Kullanıcılar)",
    ratingTmdbDesc: "En yüksek puan (TMDB)",
    titleAsc: "Başlık A-Z",
  },
  viewMode: {
    gridAria: "Izgara görünümü",
    listAria: "Liste görünümü",
  },
  creatorCredit: "Yapımcı: {{creator}}",
  unknownCreator: "Bilinmeyen yapımcı",
  creatorYear: "{{creator}} · {{year}}",
  noRating: "Puan yok",
  tmdbRating: "TMDB {{rating}}",
  states: {
    watched: "İzlendi",
    watching: "İzleniyor",
    queued: "Sırada",
  },
  period: {
    allTime: "Tüm zamanlar",
    thisYear: "Bu yıl",
    last10Years: "Son 10 yıl",
    thisWeek: "Bu hafta",
    today: "Bugün",
  },
  language: {
    all: "Tüm diller",
    english: "İngilizce",
    spanish: "İspanyolca",
    french: "Fransızca",
    german: "Almanca",
    italian: "İtalyanca",
    portuguese: "Portekizce",
    japanese: "Japonca",
    korean: "Korece",
    chinese: "Çince",
    hindi: "Hintçe",
    turkish: "Türkçe",
    russian: "Rusça",
    arabic: "Arapça",
    swedish: "İsveççe",
    danish: "Danca",
    norwegian: "Norveççe",
    finnish: "Fince",
    dutch: "Felemenkçe",
  },
  errors: {
    load: "Dizi arşivi şu anda yüklenemedi.",
    empty: "Bu filtrelerle eşleşen başlık yok.",
    end: "Dizi arşivinin sonu.",
  },
} as const satisfies WidenStrings<typeof enTvArchive>;
