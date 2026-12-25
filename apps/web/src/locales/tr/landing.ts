import type { WidenStrings } from "../types";
import type { enLanding } from "../en/landing";

export const trLanding = {
  hero: {
    heading: "Her izlediğin, kayıtlı.",
    kicker: "Film ve dizi günlüğü",
    kickerLateShow: "Gece gösterimi · projeksiyon hâlâ sıcak",
    kickerRedRoom: "Bayram baskısı · film ve dizi günlüğü",
    ratingRocket: "1-10 arası roket puanı ver",
    ratingLight: "1-10 arası hafif puan ver",
    body: "İzlediklerini kaydet, {{rating}}, dizileri bölüm bölüm takip et ve takip ettiğin kişilerin neler izlediğini gör.",
    startDiary: "Günlüğünü ücretsiz başlat",
    logIn: "Giriş yap",
    browse: "Üye olmadan film ve dizilere göz at →",
    meta: "Günlük · Roketler · Makaralar · Akış",
    metaRedRoom: "Günlük · Işıklar · Makaralar · Akış",
  },
  trending: {
    filmsHeading: "TMDB'de popüler · Filmler",
    loadingFilms: "Popüler filmler yükleniyor",
    filmsAria: "Popüler filmler",
    tvHeading: "Popüler · Diziler",
    loadingTv: "Popüler diziler yükleniyor",
    tvAria: "Popüler diziler",
  },
  specimen: {
    heading: "Günlüğün · Örnek",
    fallbackTitle: "İzlediğin bir film",
    days: {
      fri: "Cum 06",
      wed: "Çar 04",
      mon: "Pzt 02",
    },
  },
} as const satisfies WidenStrings<typeof enLanding>;
