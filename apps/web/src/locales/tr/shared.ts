import type { WidenStrings } from "../types";
import type { enShared } from "../en/shared";

export const trShared = {
  rating: {
    ariaLabel: "10 üzerinden puan",
    notRated: "Puanlanmadı",
    valueOfTen: "10 üzerinden {{value}}",
    notRatedDrag: "Puanlanmadı · fırlatmak için sürükle",
    notRatedDragRedRoom: "Puanlanmadı · yakmak için sürükle",
    saved: "Kaydedildi {{value}} ✓",
    clear: "Temizle",
    tenOrbit: "10 / 10 · Yörüngede",
    tenLit: "10 / 10 · Hepsi yanıyor",
    half: "0.5 / 10 · Bana göre değil, şef.",
  },
  liked: {
    aria: "Beğenildi",
  },
  confirm: {
    closeAria: "{{title}} penceresini kapat",
    defaultContext: "Onayla",
    defaultConfirm: "Onayla",
    defaultCancel: "Vazgeç",
    currentPassword: "Mevcut şifre",
  },
  modal: {
    closeDefault: "Pencereyi kapat",
  },
  calendar: {
    selectDate: "Tarih seç",
    change: "Değiştir",
    previousMonth: "Önceki ay",
    nextMonth: "Sonraki ay",
  },
  decade: {
    ler: "{{decade}}'ler",
    lar: "{{decade}}'lar",
  },
  favoriteGenres: {
    action: "Aksiyon",
    adventure: "Macera",
    animation: "Animasyon",
    comedy: "Komedi",
    crime: "Suç",
    documentary: "Belgesel",
    drama: "Dram",
    family: "Aile",
    fantasy: "Fantastik",
    history: "Tarih",
    horror: "Korku",
    music: "Müzik",
    mystery: "Gizem",
    romance: "Romantik",
    scienceFiction: "Bilim Kurgu",
    thriller: "Gerilim",
    war: "Savaş",
    western: "Vestern",
  },
} as const satisfies WidenStrings<typeof enShared>;
