import { favoriteGenreValues, type FavoriteGenre } from "@/types/api";

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024;

export const IMAGE_UPLOAD_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const IMAGE_UPLOAD_MIME_TYPE_SET = new Set<string>(
  IMAGE_UPLOAD_MIME_TYPES,
);

export const MAX_FAVORITE_GENRES = 4;

export const FAVORITE_GENRE_OPTIONS: FavoriteGenre[] = [...favoriteGenreValues];
