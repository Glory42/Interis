import type { WidenStrings } from "../types";
import type { enPush } from "../en/push";

export const trPush = {
  device: {
    checking: "Bu cihaz kontrol ediliyor…",
    label: "Bu cihazda push bildirimleri",
    notes: {
      unsupported: "Bu tarayıcı push bildirimlerini alamıyor.",
      needsInstall:
        "iPhone ve iPad'de push yalnızca yüklü uygulamada çalışır: Paylaş'a dokun, ardından Ana Ekrana Ekle'yi seç, Interis'i Ana Ekranından aç ve burada etkinleştir.",
      blocked:
        "Bu site için bildirimler engellendi. Tarayıcı site ayarlarından izin ver, sonra buraya dön.",
    },
    onNote: "Interis kapalıyken bile bu cihaz bildirim alır.",
    offNote: "Bunu açtığında tarayıcın izin isteyecek.",
    errors: {
      blocked: "Bu site için bildirimler engellendi.",
      dismissed: "Bildirimlere izin vermedin, bu yüzden push kapalı kalacak.",
      generic: "Bu cihazdaki push ayarı değiştirilemedi. Tekrar dene.",
    },
  },
  preferences: {
    loadError: "Push ayarların yüklenemedi.",
    loading: "Push ayarları yükleniyor",
    heading: "Şunlar için bildirim gönder",
    saveError: "Bu değişiklik kaydedilemedi.",
    categories: {
      follows: {
        label: "Takipçiler ve liste davetleri",
        hint: "Biri seni takip eder, bir listeye davet eder veya listene katılır",
      },
      likes: {
        label: "Beğeniler",
        hint: "İncelemelerinde, gönderilerinde ve etkinliğinde",
      },
      comments: {
        label: "Yorumlar",
        hint: "İncelemelerinde ve gönderilerinde",
      },
      moderation: {
        label: "Moderasyon bildirimleri",
        hint: "Bir moderatör içeriklerinden birini kaldırdı",
      },
    },
  },
  permissionErrors: {
    blocked: "Bildirimler engellendi",
    notAllowed: "Bildirimlere izin verilmedi",
  },
  serviceWorkerTimeout: "Servis çalışanı çalışmıyor",
} as const satisfies WidenStrings<typeof enPush>;
