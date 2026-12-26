import type { WidenStrings } from "../types";
import type { enPreferences } from "../en/preferences";

export const trPreferences = {
  title: "Tercihler",
  description: "Görünümünü ve dilini seç — değişiklikler anında uygulanır.",
  loading: "Tercihler yükleniyor",
  saving: "Kaydediliyor…",
  theme: {
    heading: "Tema",
    aria: "Tema",
    current: "Geçerli",
    default: "Varsayılan",
    secret: "Gizli",
    preview: {
      diary: "Günlük",
      screeningRoom: "Gösterim odası",
      meta: "Gece Gösterimi, Işıklar Kısık · 12 film",
    },
  },
  language: {
    heading: "Dil",
    aria: "Dil",
    accountHint: "Seçimin hesabına ve bu tarayıcıya kaydedilir.",
    options: {
      en: {
        name: "English",
        tagline: "English interface",
      },
      tr: {
        name: "Türkçe",
        tagline: "Türkçe arayüz",
      },
    },
  },
} as const satisfies WidenStrings<typeof enPreferences>;
