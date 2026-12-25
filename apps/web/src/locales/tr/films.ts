import type { WidenStrings } from "../types";
import type { enFilms } from "../en/films";

export const trFilms = {
  head: {
    title: "Filmler · Interis",
    description:
      "Interis film arşivine tür, dil, dönem ve puana göre göz at.",
  },
  archive: {
    heading: "Filmler",
    error: "Film arşivi şu anda yüklenemedi.",
    empty: "Bu filtrelerle eşleşen başlık yok.",
    end: "Film arşivinin sonu.",
    directedBy: "Yönetmen: {{name}}",
    unknownDirector: "Yönetmen bilinmiyor",
    unknownYear: "Bilinmiyor",
    state: {
      watched: "İzlendi",
      queued: "Sırada",
    },
    sort: {
      trending: "Popüler",
      releaseDesc: "En yeni çıkış",
      releaseAsc: "En eski çıkış",
      logsDesc: "En çok kaydedilen",
      ratingUserDesc: "En yüksek puan (Kullanıcılar)",
      ratingTmdbDesc: "En yüksek puan (TMDB)",
      titleAsc: "Başlık A-Z",
    },
  },
  card: {
    overviewFallback: "Bu film için henüz özet yok.",
    openDetails: "Ayrıntıları aç",
  },
  detail: {
    budgetBoxOffice: "Bütçe / Gişe",
    directedBy: "Yönetmen",
    overviewFallback: "Bu başlık için özet bulunmuyor.",
    similarHeading: "Benzer Filmler",
    reviewsEmpty: "Bu film için henüz inceleme yok.",
    runtime: {
      minutes: "{{minutes}} dk",
      hours: "{{hours}} sa",
      hoursMinutes: "{{hours}} sa {{minutes}} dk",
    },
  },
  logs: {
    heading: "Topluluk kayıtları",
    loading: "Kayıtlar yükleniyor",
    error: "Film kayıtları yüklenemedi.",
    empty: "Bu filmi henüz kimse kaydetmedi.",
    loggedOn: "{{date}} tarihinde kaydedildi",
    rewatch: "Tekrar",
    unknownDate: "Bilinmiyor",
  },
} as const satisfies WidenStrings<typeof enFilms>;
