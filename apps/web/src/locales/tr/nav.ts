import type { WidenStrings } from "../types";
import type { enNav } from "../en/nav";

export const trNav = {
  mainAria: "Ana menü",
  links: {
    feed: "Akış",
    films: "Filmler",
    tv: "Diziler",
  },
  mobile: {
    sectionsAria: "Bölümler",
    you: "Sen",
    signIn: "Giriş yap",
  },
  search: {
    openAria: "Ara",
    openGlobalAria: "Genel aramayı aç",
    placeholder: "ara...",
  },
  navbar: {
    loading: "YÜKLENİYOR",
    login: "GİRİŞ",
    register: "KAYIT OL",
  },
  profileMenu: {
    openAria: "Profil menüsünü aç",
    menuAria: "Profil seçenekleri",
    avatarAlt: "{{username}} avatarı",
    profile: "Profil",
    admin: "Yönetim",
    theme: "Tema",
    settings: "Ayarlar",
    signOut: "Çıkış yap",
    signingOut: "Çıkış yapılıyor",
    themeMenuAria: "Tema seçenekleri",
    active: "Etkin",
  },
  notifications: {
    openAria: "Bildirimleri aç",
    menuAria: "Bildirimler",
    title: "Bildirimler",
    deleteAria: "Bildirimi sil",
    loading: "Bildirimler yükleniyor",
    empty: "Henüz bildirim yok.",
    markAllRead: "Tümünü okundu say",
    clearAll: "Tümünü temizle",
    confirmClear: "Temizlemeyi onayla",
    clearAllAria: "Tüm bildirimleri temizle",
    confirmClearAria: "Tüm bildirimleri temizlemeyi onayla",
    messages: {
      follow: "seni takip etmeye başladı",
      likeReview: "incelemeni beğendi",
      likePost: "gönderini beğendi",
      likeActivity: "etkinliğini beğendi",
      commentReview: "incelemene yorum yaptı",
      commentPost: "gönderine yorum yaptı",
      listInvite: "seni bir listeyi düzenlemeye davet etti",
      listInviteAccepted: "listene katıldı",
    },
    listInvite: {
      invitedWithTitle: " seni “{{title}}” listesini düzenlemeye davet etti",
      invitedNoTitle: " seni bir listeyi düzenlemeye davet etti",
      joinedWithTitle: "“{{title}}” listene katıldı",
      accept: "Kabul et",
      decline: "Reddet",
    },
    removal: {
      removed: "Bir moderatör {{label}} içeriğini kaldırdı",
      fallbackLabel: "gönderi",
      labels: {
        review: "inceleme",
        post: "gönderi",
        comment: "yorum",
        list: "liste",
      },
    },
  },
} as const satisfies WidenStrings<typeof enNav>;
