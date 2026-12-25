import type { WidenStrings } from "../types";
import type { enMedia } from "../en/media";

export const trMedia = {
  archiveCountOne: "{{formattedCount}} başlık",
  archiveCountMany: "{{formattedCount}} başlık",
  watchedOn: "{{date}} tarihinde izlendi",
  airDay: {
    today: "Bugün",
    tomorrow: "Yarın",
    inDays: "{{count}} gün sonra",
  },
  kinds: {
    film: "Film",
    tv: "Dizi",
  },
  nouns: {
    movie: "film",
    series: "dizi",
  },
  actions: {
    watched: "İzlendi",
    watch: "İzle",
    liked: "Beğenildi",
    like: "Beğen",
    watchlisted: "İzleme listesinde",
    watchlist: "İzleme listesi",
  },
  cancel: "İptal",
  confirm: "Onayla",
  episodeName: "Bölüm {{number}}",
  posterAlt: "{{title}} afişi",
  avatarAlt: "{{username}} avatarı",
  noArt: "Görsel yok",
  placeholders: {
    poster: "Afiş yok",
    backdrop: "Arka plan yok",
    still: "Kare yok",
    avatar: "Kullanıcı",
  },
  spoilers: "Spoiler",
  toasts: {
    filmError: "Bu film güncellenemedi",
  },
  logCount: {
    one: "kayıt",
    other: "kayıt",
  },
} as const satisfies WidenStrings<typeof enMedia>;
