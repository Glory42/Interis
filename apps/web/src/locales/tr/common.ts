import type { WidenStrings } from "../types";
import type { enCommon } from "../en/common";

export const trCommon = {
  appName: "Interis",
  week: {
    label: "HF {{week}} · {{range}}",
  },
  meta: {
    title: "Interis",
    description:
      "İzlediklerini kaydet, inceleme yaz, arkadaşlarını takip et; film ve dizi arşivine göz at.",
    projectionBoothTitle: "Gösterim Kabini · Interis",
  },
  footer: {
    motto: "Kaydedildi, filtrelenmedi",
    mottoLateShow: "Gece gösterimi · yarın yine burada",
    mottoRedRoom: "İyi seyirler · kaydedildi, filtrelenmedi",
    developer: "Geliştirici",
    docs: "Belgeler",
    productNav: "Alt bilgi",
    legalNav: "Yasal",
    legalLabels: {
      privacy: "Privacy (EN)",
      terms: "Terms (EN)",
      cookies: "Cookies (EN)",
      kvkk: "KVKK",
      privacyTr: "Gizlilik",
      termsTr: "Koşullar",
      cookiesTr: "Çerezler",
    },
  },
  notFound: {
    slate: "Makara 404 · Sahne kayıp",
    title: "Karartma.",
    description:
      "Bu kare makarada yok. Bağlantı yanlış yazılmış olabilir ya da sayfa kesilmiş olabilir.",
    backHome: "Ana sayfaya dön",
    search: "Ara",
    browseFilms: "Filmlere göz at",
  },
  routeError: {
    kicker: "Rota Hatası",
    title: "Bir şeyler ters gitti",
    unexpected: "Beklenmeyen rota hatası.",
    retry: "Yeniden dene",
    titles: {
      shell: "Uygulama kabuğu yüklenemedi",
      home: "Ana akış yüklenemedi",
      settings: "Ayarlar kullanılamıyor",
      admin: "Yönetim paneli kullanılamıyor",
      season: "Sezon kullanılamıyor",
      upNext: "Sıradakiler kullanılamıyor",
      serialArchive: "Dizi arşivi kullanılamıyor",
      serialDetail: "Dizi ayrıntısı kullanılamıyor",
      movieArchive: "Film arşivi kullanılamıyor",
      movieDetail: "Film ayrıntısı kullanılamıyor",
      profile: "Profil kullanılamıyor",
    },
  },
  toaster: {
    dismiss: "Bildirimi kapat",
  },
  states: {
    tryAgain: "Tekrar dene",
  },
  toast: {
    languageErrorTitle: "Dil değiştirilemedi",
    languageErrorDetail: "Dil tercihin kaydedilemedi. Lütfen tekrar dene.",
    themeErrorTitle: "Tema değiştirilemedi",
    themeErrorDetail: "Tema tercihin kaydedilemedi. Lütfen tekrar dene.",
  },
  apiErrors: {
    network: "Sunucuya ulaşılamıyor. Bağlantını kontrol edip tekrar dene.",
    timeout: "İstek zaman aşımına uğradı. Lütfen tekrar dene.",
    unauthorized: "Devam etmek için lütfen giriş yap.",
    forbidden: "Bunun için iznin yok.",
    notFound: "Aradığın şeyi bulamadık.",
    conflict: "Bu işlem mevcut durumla çakışıyor. Yenileyip tekrar dene.",
    validation: "Lütfen işaretli alanları kontrol edip tekrar dene.",
    badRequest: "İstek tamamlanamadı. Ayrıntıları kontrol edip tekrar dene.",
    tooManyRequests: "Çok fazla istek gönderildi. Biraz bekleyip tekrar dene.",
    serviceUnavailable: "Hizmet geçici olarak kullanılamıyor. Lütfen biraz sonra tekrar dene.",
    serverError: "Bizim tarafımızda bir şeyler ters gitti. Lütfen tekrar dene.",
    passwordResetRequired:
      "Bir yönetici şifreni sıfırlamanı istedi. Kurtarma sorunla yeni bir şifre belirle.",
    payloadTooLarge: "Bu dosya veya istek çok büyük.",
    malformedBody: "Bu isteği okuyamadık. Lütfen tekrar dene.",
    corsNotAllowed: "Bu kaynağın bu isteği yapmasına izin verilmiyor.",
    generic: "Bir şeyler ters gitti. Lütfen tekrar dene.",
  },
} as const satisfies WidenStrings<typeof enCommon>;
