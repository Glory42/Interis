import type { WidenStrings } from "../types";
import type { enReports } from "../en/reports";

export const trReports = {
  dialog: {
    titles: {
      review: "İncelemeyi bildir",
      post: "Gönderiyi bildir",
      comment: "Yorumu bildir",
      list: "Listeyi bildir",
    },
    reasons: {
      spam: "Spam",
      harassment: "Taciz",
      inappropriate: "Uygunsuz içerik",
      other: "Diğer",
    },
    closeAria: "Bildirim penceresini kapat",
    detailsPlaceholder: "Ek ayrıntılar (isteğe bağlı)",
    thanks: "Teşekkürler — bu içerik inceleme için bildirildi.",
    close: "Kapat",
    cancel: "İptal",
    submitting: "gönderiliyor",
    submit: "bildirimi gönder",
    errorFallback: "Bildirim gönderilemedi.",
  },
} as const satisfies WidenStrings<typeof enReports>;
