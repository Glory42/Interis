import type { WidenStrings } from "../types";
import type { enSettings } from "../en/settings";

export const trSettings = {
  headerTitle: "Hesap Ayarları",
  sectionsAria: "Ayar bölümleri",
  accountLine: "@{{username}}{{theme}}",
  signOut: "Çıkış yap",
  tabs: {
    profile: "Profil",
    theme: "Tema",
    language: "Dil",
    auth: "Hesap ve güvenlik",
    blocked: "Engellenenler ve sessize alınanlar",
    data: "Verilerin",
    notifications: "Bildirimler",
    deleteAccount: "Hesabı sil",
  },
  language: {
    title: "Dil",
    description: "Arayüz ve film bilgileri için dili seç.",
    accountHint: "Seçimin hesabına ve bu tarayıcıya kaydedilir.",
    guestHint: "Seçimin bu tarayıcıya kaydedilir.",
  },
} as const satisfies WidenStrings<typeof enSettings>;
