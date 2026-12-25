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
} as const satisfies WidenStrings<typeof enMedia>;
