import type { WidenStrings } from "../types";
import type { enMediaFollowing } from "../en/mediaFollowing";

export const trMediaFollowing = {
  panel: {
    aria: "Takip ettiğin kişiler",
    avg: "ort.",
    more: "+ {{formattedCount}} daha",
  },
  summary: {
    filmOne: "Takip ettiğin {{formattedCount}} kişi bunu izledi",
    filmMany: "Takip ettiğin {{formattedCount}} kişi bunu izledi",
    tvOne: "Takip ettiğin {{formattedCount}} kişi bunu izliyor",
    tvMany: "Takip ettiğin {{formattedCount}} kişi bunu izliyor",
  },
  status: {
    watching: "İzliyor",
    paused: "Ara verildi",
    dropped: "Bıraktı",
    completed: "Tamamladı",
    watched: "İzledi",
    rated: "Puanladı",
    reviewed: "İnceleme yazdı",
  },
  person: {
    profileAria: "{{name}} profili",
    review: "İnceleme",
  },
} as const satisfies WidenStrings<typeof enMediaFollowing>;
