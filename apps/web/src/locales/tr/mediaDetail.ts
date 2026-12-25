import type { WidenStrings } from "../types";
import type { enMediaDetail } from "../en/mediaDetail";

export const trMediaDetail = {
  actionCard: {
    trackFilm: "Bu filmi takip et",
    trackShow: "Bu diziyi takip et",
    signInPrompt: "Kaydetmek, puanlamak ve incelemek için giriş yap.",
    signIn: "Giriş yap",
    viewDiary: "günlüğü gör",
    activityAria: "Etkinliğin",
    yourRating: "Puanın",
    ratingHint: "Sürükle veya dokun · bırakınca kaydedilir",
    ratingHintClear:
      "Sürükle veya dokun · bırakınca kaydedilir · temizlemek için {{score}} puanına tekrar dokun",
  },
  logButton: {
    log: "Kaydet",
    logAgain: "Tekrar kaydet",
    loginToLog: "Kaydetmek için giriş yap",
    loginToLogAgain: "Tekrar kaydetmek için giriş yap",
    yourReviews: "İncelemelerin",
    writeNew: "Yeni bir incelemeyle tekrar kaydet",
  },
  fallback: {
    invalidId: "Geçersiz {{noun}} kimliği.",
    loadError: "Bu {{noun}} şu anda yüklenemedi.",
    loadingFilm: "Film yükleniyor",
    loadingShow: "Dizi yükleniyor",
  },
  main: {
    castFallback: "Oyuncu",
    atAGlanceAria: "Bir bakışta",
    logsLine: "{{app}} · {{logs}}",
    tmdb: "TMDB",
    runtime: "Süre",
    credits: "Künye",
    showLess: "Daha az göster",
    moreCast: "+ {{count}} daha oyuncu",
  },
  reviews: {
    heading: "İncelemeler",
    sort: {
      popular: "Popüler",
      recent: "Yeni",
      following: "Takip edilenler",
    },
    followingEmpty: "Takip ettiğin kişilerden henüz inceleme yok.",
    loadMoreLoading: "Yükleniyor...",
    loadMore: "Daha fazla inceleme yükle",
    unrated: "Puanlanmadı",
    spoilersShow: "Spoiler · göster",
  },
  ratingBreakdown: {
    title: "Puan Dağılımı",
  },
  translationFallbackNotice:
    "Bu başlık için henüz Türkçe çeviri yok — İngilizce gösteriliyor.",
  unwatch: {
    title: "İzlenmedi olarak işaretlensin mi?",
    descriptionMovie: "Bu filmi beğendin veya puanladın.",
    descriptionShow: "Bu diziyi beğendin veya puanladın.",
    confirm: "İzlenmedi işaretle",
    clearLikeRating: "Beğenini ve puanını da kaldır",
    stayMovie: "Kayıtların ve incelemelerin kalır.",
    stayShow: "Kayıtların ve incelemelerin kalır; bölüm ilerlemesi sıfırlanır.",
  },
} as const satisfies WidenStrings<typeof enMediaDetail>;
