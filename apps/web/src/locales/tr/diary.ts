import type { WidenStrings } from "../types";
import type { enDiary } from "../en/diary";

export const trDiary = {
  entry: {
    posterAlt: "{{title}} afişi",
    watchedLogged: "İzlendi {{watchedDate}} • Kaydedildi {{loggedDate}}",
    score: "Puan: {{rating}}",
    rewatch: "Tekrar izleme",
    spoilers: "Spoiler",
    reviewCreated: "İnceleme {{date}} tarihinde oluşturuldu",
  },
} as const satisfies WidenStrings<typeof enDiary>;
