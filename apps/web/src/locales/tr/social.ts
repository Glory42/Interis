import type { WidenStrings } from "../types";
import type { enSocial } from "../en/social";

export const trSocial = {
  suggestions: {
    loading: "Takip edilecek kişiler yükleniyor",
    error: "Öneriler şu anda yüklenemedi.",
    empty: "Henüz önerilecek kimse yok. Daha fazla kişi katılınca tekrar göz at.",
  },
  suggestionReason: {
    agrees: "{{title}} konusunda hemfikirsiniz",
    agreesWithCount: "{{title}} konusunda hemfikirsiniz · {{formatted}} ortak başlık",
    watchedOne: "Başlıklarından birini izledi",
    watchedMany: "Başlıklarından {{formatted}} tanesini izledi",
    popular: "Interis'te popüler · {{followers}}",
    followerOne: "{{formatted}} takipçi",
    followerMany: "{{formatted}} takipçi",
    active: "Interis'te aktif",
  },
  follow: {
    follow: "Takip et",
    following: "Takip ediliyor",
    unfollow: "Takip etmeyi bırak",
    followAria: "{{label}} @{{username}}",
    unfollowAria: "@{{username}} kullanıcısını takip etmeyi bırak",
    followBack: "Geri takip et",
  },
  followList: {
    followersTitle: "Takipçiler",
    followingTitle: "Takip edilenler",
    closeFollowersAria: "Takipçiler penceresini kapat",
    closeFollowingAria: "Takip edilenler penceresini kapat",
    loadingFollowers: "Takipçiler yükleniyor",
    loadingFollowing: "Takip edilenler yükleniyor",
    errorFollowers: "Takipçiler yüklenemedi.",
    errorFollowing: "Takip edilenler yüklenemedi.",
    emptyFollowers: "Henüz takipçi yok.",
    emptyFollowing: "Henüz kimseyi takip etmiyorsun.",
    removeAria: "@{{username}} kullanıcısını takipçilerinden çıkar",
    removeTitle: "Takipçiyi çıkar",
  },
} as const satisfies WidenStrings<typeof enSocial>;
