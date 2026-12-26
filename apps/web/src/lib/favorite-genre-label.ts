import type { FavoriteGenre } from "@interis/contracts";
import { translate, type TranslationKey } from "@/features/locale/i18n";

const GENRE_KEYS: Record<FavoriteGenre, TranslationKey> = {
  Action: "shared.favoriteGenres.action",
  Adventure: "shared.favoriteGenres.adventure",
  Animation: "shared.favoriteGenres.animation",
  Comedy: "shared.favoriteGenres.comedy",
  Crime: "shared.favoriteGenres.crime",
  Documentary: "shared.favoriteGenres.documentary",
  Drama: "shared.favoriteGenres.drama",
  Family: "shared.favoriteGenres.family",
  Fantasy: "shared.favoriteGenres.fantasy",
  History: "shared.favoriteGenres.history",
  Horror: "shared.favoriteGenres.horror",
  Music: "shared.favoriteGenres.music",
  Mystery: "shared.favoriteGenres.mystery",
  Romance: "shared.favoriteGenres.romance",
  "Science Fiction": "shared.favoriteGenres.scienceFiction",
  Thriller: "shared.favoriteGenres.thriller",
  War: "shared.favoriteGenres.war",
  Western: "shared.favoriteGenres.western",
};

export const favoriteGenreLabel = (genre: FavoriteGenre): string =>
  translate(GENRE_KEYS[genre]);
