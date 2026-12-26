import {
  copyIntlLocale,
  formatCopyDecimal,
  formatCopyNumber,
} from "@interis/core";
import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";

// Cards stay platform-neutral strings; each locale supplies its own fixed copy.
export type ShareCardCopy = {
  mediaKindFilm: string;
  mediaKindSeries: string;
  communityRating: string;
  review: string;
  containsSpoilers: string;
  list: string;
  rankedList: string;
  titleOne: string;
  titleMany: string;
  profile: string;
  profileJournal: string;
  favorites: string;
  profileStats: { filmLogs: string; tvLogs: string; reviews: string; followers: string };
  yearInReview: string;
  recapPartialHeading: (year: number) => string;
  recapFullHeading: (year: number) => string;
  recapEmpty: string;
  creditFilm: (name: string) => string;
  creditSeries: (name: string) => string;
  storyRecapSuffix: string;
  storyThisYear: string;
  storyYearInFrames: string;
  storyFilmOfYear: string;
  storyPosterPrefix: string;
  storyFilms: string;
  storySeries: string;
  storyEpisodes: string;
  storyHours: string;
  storyPartialFooter: (year: number) => string;
  storyFullFooter: string;
};

const CARD_COPY: Record<Locale, ShareCardCopy> = {
  en: {
    mediaKindFilm: "Film",
    mediaKindSeries: "TV",
    communityRating: "Community rating",
    review: "Review",
    containsSpoilers: "CONTAINS SPOILERS",
    list: "List",
    rankedList: "Ranked list",
    titleOne: "title",
    titleMany: "titles",
    profile: "Profile",
    profileJournal: "Film & TV journal",
    favorites: "Favorites",
    profileStats: {
      filmLogs: "Film logs",
      tvLogs: "TV logs",
      reviews: "Reviews",
      followers: "Followers",
    },
    yearInReview: "Year in review",
    recapPartialHeading: (year) => `${year} so far`,
    recapFullHeading: (year) => `${year} in review`,
    recapEmpty: "Nothing logged yet — the reel is still loading.",
    creditFilm: (name) => `Directed by ${name}`,
    creditSeries: (name) => `Created by ${name}`,
    storyRecapSuffix: "RECAP",
    storyThisYear: "THIS YEAR, YOU WERE",
    storyYearInFrames: "THE YEAR IN FRAMES",
    storyFilmOfYear: "FILM OF THE YEAR",
    storyPosterPrefix: "FILM",
    storyFilms: "FILMS",
    storySeries: "SERIES",
    storyEpisodes: "EPISODES",
    storyHours: "HOURS",
    storyPartialFooter: (year) => `${year} SO FAR`,
    storyFullFooter: "A YEAR IN THE DARK",
  },
  tr: {
    mediaKindFilm: "Film",
    mediaKindSeries: "Dizi",
    communityRating: "Topluluk puanı",
    review: "İnceleme",
    containsSpoilers: "SPOILER İÇERİR",
    list: "Liste",
    rankedList: "Sıralı liste",
    titleOne: "başlık",
    titleMany: "başlık",
    profile: "Profil",
    profileJournal: "Film ve dizi günlüğü",
    favorites: "Favoriler",
    profileStats: {
      filmLogs: "Film kayıtları",
      tvLogs: "Dizi kayıtları",
      reviews: "İncelemeler",
      followers: "Takipçiler",
    },
    yearInReview: "Yıl incelemesi",
    recapPartialHeading: (year) => `${year} şimdiye kadar`,
    recapFullHeading: (year) => `${year} incelemesi`,
    recapEmpty: "Henüz kayıt yok — makara hâlâ yükleniyor.",
    creditFilm: (name) => `Yönetmen: ${name}`,
    creditSeries: (name) => `Oluşturan: ${name}`,
    storyRecapSuffix: "ÖZETİ",
    storyThisYear: "BU YIL SEN:",
    storyYearInFrames: "KARELERDEKİ YIL",
    storyFilmOfYear: "YILIN FİLMİ",
    storyPosterPrefix: "FİLM",
    storyFilms: "FİLM",
    storySeries: "DİZİ",
    storyEpisodes: "BÖLÜM",
    storyHours: "SAAT",
    storyPartialFooter: (year) => `${year} ŞİMDİYE KADAR`,
    storyFullFooter: "KARANLIKTA BİR YIL",
  },
};

export const shareCardCopy = (locale: Locale = DEFAULT_LOCALE): ShareCardCopy =>
  CARD_COPY[locale];

export const cardIntlLocale = (locale: Locale = DEFAULT_LOCALE): string =>
  copyIntlLocale(locale);

export const cardUpper = (value: string, locale: Locale = DEFAULT_LOCALE): string =>
  value.toLocaleUpperCase(cardIntlLocale(locale));

// English relies on the cards' existing uppercase CSS; Turkish gets dotted İs
// before CSS/JS uppercasing can use the locale-insensitive default.
export const cardLabel = (value: string, locale: Locale = DEFAULT_LOCALE): string =>
  locale === "tr" ? cardUpper(value, locale) : value;

export const formatCardNumber = (value: number, locale: Locale = DEFAULT_LOCALE): string =>
  formatCopyNumber(value, locale);

// List cards historically printed raw English counts; Turkish gets Intl grouping.
export const formatCardEntryCount = (value: number, locale: Locale = DEFAULT_LOCALE): string =>
  locale === "tr" ? formatCardNumber(value, locale) : String(value);

export const formatCardDecimal = (value: number, locale: Locale = DEFAULT_LOCALE): string =>
  formatCopyDecimal(value, locale);
