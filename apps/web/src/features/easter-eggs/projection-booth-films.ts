export type ProjectionBoothFilm = {
  tmdbId: number;
  title: string;
  year: number;
  credit: string;
  note: string;
};

// Films about the pictures: eight ways of looking at a screen.
export const PROJECTION_BOOTH_FILMS: ProjectionBoothFilm[] = [
  {
    tmdbId: 11216,
    title: "Cinema Paradiso",
    year: 1988,
    credit: "Giuseppe Tornatore",
    note: "A love letter to the neighbourhood picture house.",
  },
  {
    tmdbId: 599,
    title: "Sunset Boulevard",
    year: 1950,
    credit: "Billy Wilder",
    note: "A screenwriter, a mansion, and the movie business's darkest mirror.",
  },
  {
    tmdbId: 872,
    title: "Singin' in the Rain",
    year: 1952,
    credit: "Gene Kelly & Stanley Donen",
    note: "The talkies arrive and the movies learn to sing.",
  },
  {
    tmdbId: 1675,
    title: "Day for Night",
    year: 1973,
    credit: "François Truffaut",
    note: "A director's diary of the joyful chaos behind the camera.",
  },
  {
    tmdbId: 10849,
    title: "The Purple Rose of Cairo",
    year: 1985,
    credit: "Woody Allen",
    note: "When the hero of the film walks off the screen.",
  },
  {
    tmdbId: 43003,
    title: "F for Fake",
    year: 1973,
    credit: "Orson Welles",
    note: "A trickster's essay on art, lies and the frame.",
  },
  {
    tmdbId: 522,
    title: "Ed Wood",
    year: 1994,
    credit: "Tim Burton",
    note: "The best worst filmmaker ever, and the people who believed in him.",
  },
  {
    tmdbId: 44826,
    title: "Hugo",
    year: 2011,
    credit: "Martin Scorsese",
    note: "A clockwork boy, a hidden cinephile and the birth of the movies.",
  },
];

// Picks a film from the programme, avoiding the one just shown when possible.
export const pickProjectionBoothFilm = (
  previousTmdbId: number | null = null,
  random: number = Math.random(),
): ProjectionBoothFilm => {
  const pool = PROJECTION_BOOTH_FILMS.filter((film) => film.tmdbId !== previousTmdbId);
  const options = pool.length > 0 ? pool : PROJECTION_BOOTH_FILMS;
  const index = Math.min(options.length - 1, Math.max(0, Math.floor(random * options.length)));
  return options[index] ?? PROJECTION_BOOTH_FILMS[0];
};
