import type { WidenStrings } from "../types";
import type { enShare } from "../en/share";

export const trShare = {
  mediaFallback: "Interis'te {{title}}.",
  seasonLabel: "Sezon {{number}}",
  specialsLabel: "Özel Bölümler",
  seasonTitle: "{{title}} · {{season}}",
  personActor: "Interis'te {{name}} oyunculuğundaki filmler ve diziler.",
  personDirector: "Interis'te {{name}} yönetmenliğindeki filmler ve diziler.",
  recap: {
    partialTitle: "{{name}} · {{year}} şimdiye kadar",
    fullTitle: "{{name}} · {{year}} incelemesi",
    emptyDescription: "Interis'te {{name}}'in film ve dizi yılı.",
    bodyNoHighlight: "Interis'te {{counts}}.",
    bodyWithHighlight: "Interis'te {{counts}}. {{highlight}}",
    filmOne: "{{formatted}} film",
    filmMany: "{{formatted}} film",
    seriesOne: "{{formatted}} dizi",
    seriesMany: "{{formatted}} dizi",
    hourOne: "{{formatted}} saat",
    hourMany: "{{formatted}} saat",
    join: "{{first}} ve {{second}}",
    directorHighlight: "En çok izlenen yönetmen: {{name}}.",
    genreHighlight: "En çok izlenen tür: {{genre}}.",
  },
} as const satisfies WidenStrings<typeof enShare>;
