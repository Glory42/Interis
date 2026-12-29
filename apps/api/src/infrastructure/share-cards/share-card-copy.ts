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
  interisWrap: string;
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
  storyQuietYearName: string;
  storyQuietYearTagline: string;
  storyQuietYearDescription: string;
  storyShortFilmName: string;
  storyShortFilmTagline: string;
  storyShortFilmDescription: string;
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
    interisWrap: "Interis Wrap",
    recapPartialHeading: (year) => `${year} so far`,
    recapFullHeading: (year) => `${year} Interis Wrap`,
    recapEmpty: "Nothing logged yet — the reel is still loading.",
    creditFilm: (name) => `Directed by ${name}`,
    creditSeries: (name) => `Created by ${name}`,
    storyRecapSuffix: "INTERIS WRAP",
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
    storyQuietYearName: "A QUIET YEAR",
    storyQuietYearTagline: "The screen is still dark.",
    storyQuietYearDescription: "Nothing logged this year — the reel is ready when you are.",
    storyShortFilmName: "A SHORT FILM",
    storyShortFilmTagline: "A few frames from the year.",
    storyShortFilmDescription: "Not every year is a full feature — these are the scenes that stayed.",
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
    interisWrap: "Interis Wrap",
    recapPartialHeading: (year) => `${year} şimdiye kadar`,
    recapFullHeading: (year) => `${year} Interis Wrap`,
    recapEmpty: "Henüz kayıt yok — makara hâlâ yükleniyor.",
    creditFilm: (name) => `Yönetmen: ${name}`,
    creditSeries: (name) => `Oluşturan: ${name}`,
    storyRecapSuffix: "INTERIS WRAP",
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
    storyQuietYearName: "SESSİZ BİR YIL",
    storyQuietYearTagline: "Ekran hâlâ karanlık.",
    storyQuietYearDescription: "Bu yıl hiçbir kayıt yok — ama makara senin için hazır.",
    storyShortFilmName: "KISA BİR FİLM",
    storyShortFilmTagline: "Yıldan birkaç kare.",
    storyShortFilmDescription: "Her yıl uzun metraj değil — burada kalan sahneler var.",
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
