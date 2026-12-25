import type { WidenStrings } from "../types";
import type { enOnboarding } from "../en/onboarding";

export const trOnboarding = {
  meta: {
    title: "Hoş geldin · Interis",
    description:
      "İzlediğin film ve dizileri seç, ardından zevki sana benzeyen kişileri takip et.",
  },
  routeError: {
    title: "Kurulum yüklenemedi",
  },
  page: {
    welcome: "Interis · Hoş geldin, {{username}}",
    step: "Adım {{step}} / {{total}}",
    finishError: "Kurulum tamamlanamadı. Lütfen tekrar dene.",
  },
  taste: {
    title: "Ne izledin?",
    description:
      "İzlediğin film ve dizilere dokun. Bunları zevki sana benzeyen kişileri bulmak için kullanacağız. Buradaki hiçbir şey kimsenin akışına gönderilmez.",
    loading: "Başlıklar yükleniyor",
    loadError:
      "Başlıklar şu anda yüklenemedi. Bu adımı atlayıp filmleri sonra da kaydedebilirsin.",
    saveError: "Seçimlerin kaydedilemedi. Lütfen tekrar dene.",
    skip: "Atla",
    marked: "{{total}} işaretlendi",
    continue: "Devam et",
  },
  rating: {
    prompt: "İzlediklerine dokun. İstersen her birine puan da verebilirsin.",
    prefix: "Puanla ",
    optional: " · isteğe bağlı",
    aria: "{{title}} için 10 üzerinden puanın",
  },
  tile: {
    film: "Film",
    tv: "Dizi",
  },
  people: {
    title: "Takip edilecek kişiler",
    description:
      "Zevkinin ne kadar örtüştüğüne göre sıralanır. Günlükleri ve incelemeleri akışında görünür.",
    empty:
      "Henüz önerilecek kimse yok. İnsanları daha sonra herhangi bir inceleme veya profilden bulabilirsin.",
    back: "Geri",
    skip: "Atla",
    goToFeed: "Akışına git",
  },
} as const satisfies WidenStrings<typeof enOnboarding>;
