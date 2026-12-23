export type SeedGenre = { id: number; name: string };

export const GENRE_IDS = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Drama: 18,
  Family: 10751,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Music: 10402,
  Mystery: 9648,
  Romance: 10749,
  "Science Fiction": 878,
  Thriller: 53,
} as const;

export type GenreName = keyof typeof GENRE_IDS;

export const genres = (...names: GenreName[]): SeedGenre[] =>
  names.map((name) => ({ id: GENRE_IDS[name], name }));
