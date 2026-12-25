import type { WidenStrings } from "../types";
import type { enPeople } from "../en/people";

export const trPeople = {
  roles: {
    actor: "Oyuncu",
    director: "Yönetmen",
  },
  externalLinks: {
    homepage: "Ana sayfa",
  },
  hero: {
    slate: "Interis · Kişi · {{role}}",
    bornShort: "D. {{date}}",
    diedShort: "Ö. {{date}}",
    still: "Kare",
    jobsActing: "Oyunculuk",
    labels: {
      born: "Doğum",
      died: "Ölüm",
      age: "Yaş",
    },
    more: "daha fazla",
    less: "daha az",
    stats: {
      films: "film",
      tv: "dizi",
      verbs: {
        directed: "yönetti",
        screenplays: "senaryo yazdı",
        written: "yazdı",
        produced: "yapımcılık yaptı",
        shot: "görüntü yönetti",
        edited: "kurguladı",
      },
    },
  },
  knownFor: {
    aria: "Bilinen yapımlar",
    title: "Bilinen yapımlar · TMDB'de en çok oylananlar",
  },
  page: {
    invalidSlug: "Geçersiz kişi bağlantısı.",
    loading: "Kişi yükleniyor",
    loadError: "Bu kişi şu anda yüklenemedi.",
    filmographyAria: "Filmografi",
    filmographyTitle: "Filmografi",
  },
  filmography: {
    creditsAria: "Krediler",
    crew: "Ekip",
    cast: "Kadro",
    showingPrefix: "Gösterilen: ",
    separator: ", ",
    suffix: ".",
    loading: "Krediler yükleniyor",
    empty: "Bu görünümde kredi yok.",
    loadMore: "Daha fazla kredi yükle",
    loadingMore: "Yükleniyor…",
    media: {
      combinedWord: "film ve dizi",
      combinedLabel: "Film ve dizi · {{total}}",
      moviesWord: "filmler",
      moviesLabel: "Filmler · {{total}}",
      tvWord: "diziler",
      tvLabel: "Diziler · {{total}}",
    },
    order: {
      recentWord: "en yeni önce",
      recentLabel: "En yeni önce",
      oldestWord: "en eski önce",
      oldestLabel: "En eski önce",
      popularWord: "en popüler önce",
      popularLabel: "En popüler",
    },
    lines: {
      asRole: "{{role}} olarak",
      voice: "Seslendirme",
      episodes: "{{episodes}} bölüm",
      upcoming: "Yaklaşan",
    },
    decades: {
      ler: "{{decade}}'ler",
      lar: "{{decade}}'lar",
      undated: "Tarihsiz",
      mostPopular: "En popüler",
    },
  },
  routeError: {
    actor: "Oyuncu profili kullanılamıyor",
    director: "Yönetmen profili kullanılamıyor",
  },
} as const satisfies WidenStrings<typeof enPeople>;
