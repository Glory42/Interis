import type { WidenStrings } from "../types";
import type { enTvUpNext } from "../en/tvUpNext";

export const trTvUpNext = {
  head: {
    title: "Sıradakiler · Interis",
    description: "İzlediğin dizilere devam et ve yakında yayınlanacakları gör.",
  },
  episodeKicker: {
    runtime: "{{runtime}}dk",
  },
  newBadge: "{{formattedCount}} yeni",
  progress: "{{watched}}/{{total}} böl",
  watchlist: "İzleme listesi",
  upNextTitle: "Sıradakiler",
  buttonAria: {
    withCountOne: "Sıradakiler: {{formattedCount}} dizi bekliyor",
    withCountMany: "Sıradakiler: {{formattedCount}} dizi bekliyor",
  },
  browseTv: "Dizilere göz at",
  loadError: "Sıradakiler yüklenemedi",
  emptyTitle: "Sıradaki bir şey yok",
  emptyDescription:
    "Herhangi bir dizide bir bölümü izlendi işaretle; sonraki bölüm burada görünsün.",
  newSinceLastWatched: "Son izlediğinden beri yeni",
  continueWatching: "İzlemeye devam et",
  airingSoonTitle: "Yakında yayınlanacak",
  next14Days: "· önümüzdeki 14 gün",
  airingSoonEmptyTitle: "Yakında yayınlanan bir şey yok",
  airingSoonEmptyDescription:
    "İzlediğin veya izleme listene eklediğin dizilerin önümüzdeki iki haftada yeni bölümü yok.",
  showCountOne: "{{formattedCount}} dizi",
  showCountMany: "{{formattedCount}} dizi",
  episodeCountOne: "{{formattedCount}} bölüm",
  episodeCountMany: "{{formattedCount}} bölüm",
  summaryInProgressOne: "{{formattedCount}} dizi devam ediyor",
  summaryInProgressMany: "{{formattedCount}} dizi devam ediyor",
  summaryAiringOne: "Önümüzdeki 14 günde {{formattedCount}} bölüm",
  summaryAiringMany: "Önümüzdeki 14 günde {{formattedCount}} bölüm",
  seeAll: "Tümünü gör →",
} as const satisfies WidenStrings<typeof enTvUpNext>;
