import type { UserKey } from "./accounts-data";
import type { FilmKey } from "./catalog-films-data";
import { DEMO_FILM_CONTENT } from "./film-content-demo";

export type SeedReviewText = {
  text: string;
  containsSpoilers?: boolean;
};

export type SeedFilmLogSpec = {
  film: FilmKey;
  daysAgo: number;
  rating?: number;
  rewatch?: boolean;
  liked?: boolean;
  note?: string;
  tags?: string[];
  review?: SeedReviewText;
};

export type SeedStandaloneFilmReviewSpec = {
  film: FilmKey;
  daysAgo: number;
  review: SeedReviewText;
};

export type FilmContentSpec = {
  logs: SeedFilmLogSpec[];
  standaloneReviews: SeedStandaloneFilmReviewSpec[];
  watchlist: Array<{ film: FilmKey; daysAgo: number }>;
};

export const FILM_CONTENT: Record<UserKey, FilmContentSpec> = {
  demo: DEMO_FILM_CONTENT,
  elif: {
    logs: [
      {
        film: "portrait-lady",
        daysAgo: 0,
        rating: 10,
        rewatch: true,
        liked: true,
        note: "Second viewing. The last shot is even better when you know it's coming.",
        tags: ["rewatch", "favorite"],
        review: {
          text: "Portrait of a Lady on Fire is about the intensity of a short, enclosed moment and how it colours everything after. The film gives its characters room to simply be in the same frame, and the result is the most romantic ending I know. I keep thinking about the page 28 scene and the music.",
        },
      },
      {
        film: "past-lives",
        daysAgo: 2,
        rating: 9.5,
        liked: true,
        tags: ["favorite", "romance"],
        review: {
          text: "Past Lives understands that a life is also the sum of the lives you didn't choose. The silences between Hae Sung and Nora hold years, and the camera stays generous to everyone involved. It left me staring at the ceiling for a while.",
        },
      },
      {
        film: "moonlight",
        daysAgo: 5,
        rating: 9,
        liked: true,
        tags: ["drama", "favorite"],
        review: {
          text: "Moonlight moves like a memory: three chapters, each with its own weight and rhythm. The swimming lesson, the diner conversation, the final blue light — every piece keeps the whole fragile.",
        },
      },
      {
        film: "la-la-land",
        daysAgo: 8,
        rating: 8.5,
        tags: ["music", "romance"],
        review: {
          text: "Yes, it is a little too pleased with itself, and yes, the last five minutes still knock the wind out of me. The colour blocking alone deserves a rewatch.",
        },
      },
      { film: "grand-budapest", daysAgo: 12, rating: 8.5, tags: ["comedy"] },
      { film: "eeaao", daysAgo: 18, rating: 8.5, liked: true, tags: ["family", "with friends"] },
      { film: "whiplash", daysAgo: 25, rating: 8.5, tags: ["music"] },
      { film: "perfect-days", daysAgo: 33, rating: 8, tags: ["slow cinema"] },
      { film: "parasite", daysAgo: 41, rating: 8, tags: ["thriller"] },
      { film: "spirited-away", daysAgo: 52, rating: 8, tags: ["animation"] },
      { film: "arrival", daysAgo: 64, rating: 8, tags: ["science fiction"] },
      { film: "social-network", daysAgo: 79, rating: 7.5, tags: ["drama"] },
      { film: "inception", daysAgo: 95, rating: 8, tags: ["science fiction"] },
    ],
    standaloneReviews: [],
    watchlist: [
      { film: "dark-knight", daysAgo: 2 },
      { film: "godfather", daysAgo: 9 },
      { film: "interstellar", daysAgo: 16 },
    ],
  },
  mert: {
    logs: [
      {
        film: "godfather",
        daysAgo: 1,
        rating: 10,
        rewatch: true,
        liked: true,
        note: "Annual rewatch. Every scene feels like it was carved out of stone.",
        tags: ["rewatch", "favorite", "crime"],
        review: {
          text: "The Godfather still plays like the blueprint every crime saga since has been arguing with. What struck me this time is how quiet it is: the power lives in pauses, in doors closing, in Michael's face hardening one decision at a time. A perfect film, and I don't say that lightly.",
        },
      },
      {
        film: "pulp-fiction",
        daysAgo: 4,
        rating: 9,
        liked: true,
        tags: ["crime", "rewatch"],
        review: {
          text: "Tarantino's dialogue is doing so much more than being quotable — it tells you who these people are before the violence arrives. The structure is a magic trick that still works thirty years later.",
        },
      },
      {
        film: "dark-knight",
        daysAgo: 7,
        rating: 9,
        liked: true,
        tags: ["crime", "favorite"],
        review: {
          text: "The Dark Knight is a crime film wearing a cape, and Ledger's Joker still feels like a hole in the genre's logic. The ferry sequence is a better climax than the final fight, but the whole thing moves with machine-like precision.",
        },
      },
      { film: "parasite", daysAgo: 11, rating: 9, tags: ["thriller"] },
      { film: "social-network", daysAgo: 16, rating: 8, tags: ["drama"] },
      { film: "hereditary", daysAgo: 21, rating: 7.5, tags: ["horror"] },
      { film: "mad-max", daysAgo: 27, rating: 8.5, liked: true, tags: ["action"] },
      { film: "eeaao", daysAgo: 35, rating: 8, tags: ["action"] },
      { film: "inception", daysAgo: 44, rating: 8.5, rewatch: true, tags: ["rewatch"] },
      { film: "whiplash", daysAgo: 56, rating: 9, liked: true, tags: ["music"] },
      { film: "arrival", daysAgo: 70, rating: 8, tags: ["science fiction"] },
      { film: "interstellar", daysAgo: 88, rating: 8.5, tags: ["science fiction"] },
      { film: "past-lives", daysAgo: 100, rating: 7.5, tags: ["drama"] },
    ],
    standaloneReviews: [],
    watchlist: [
      { film: "portrait-lady", daysAgo: 3 },
      { film: "blade-runner-2049", daysAgo: 13 },
    ],
  },
  zeynep: {
    logs: [
      {
        film: "spirited-away",
        daysAgo: 0,
        rating: 10,
        rewatch: true,
        liked: true,
        note: "Still my favourite film. No-Face on the train hurts differently every year.",
        tags: ["rewatch", "favorite", "animation"],
        review: {
          text: "Spirited Away is the reason I fell in love with animation as a kid and it only gets richer now. Miyazaki never talks down to Chihiro: the spirit world is scary, silly and beautiful in equal measure, and she has to earn her way through it. Every frame is alive with little details you only catch on a rewatch.",
        },
      },
      {
        film: "eeaao",
        daysAgo: 3,
        rating: 9.5,
        liked: true,
        tags: ["favorite", "family"],
        review: {
          text: "Everything Everywhere All at Once is chaotic in the best way, but what stays with me is the mother-daughter argument at the centre. The multiverse is a playground; the kindness is the point.",
        },
      },
      { film: "grand-budapest", daysAgo: 6, rating: 8.5, tags: ["comedy", "favorite"] },
      { film: "moonlight", daysAgo: 10, rating: 8, tags: ["drama"] },
      { film: "whiplash", daysAgo: 15, rating: 8.5, tags: ["music"] },
      { film: "la-la-land", daysAgo: 21, rating: 8, tags: ["music"] },
      { film: "perfect-days", daysAgo: 29, rating: 7.5, tags: ["slow cinema"] },
      { film: "parasite", daysAgo: 38, rating: 8.5, tags: ["thriller"] },
      { film: "interstellar", daysAgo: 49, rating: 8.5, tags: ["science fiction"] },
      { film: "past-lives", daysAgo: 61, rating: 8, liked: true, tags: ["romance"] },
      { film: "social-network", daysAgo: 78, rating: 7.5, tags: ["drama"] },
    ],
    standaloneReviews: [],
    watchlist: [
      { film: "portrait-lady", daysAgo: 4 },
      { film: "dark-knight", daysAgo: 12 },
      { film: "hereditary", daysAgo: 25 },
    ],
  },
  can: {
    logs: [
      {
        film: "arrival",
        daysAgo: 1,
        rating: 10,
        liked: true,
        note: "The heptapod language is still the best alien communication design in film.",
        tags: ["favorite", "science fiction"],
        review: {
          text: "Arrival is less about first contact than about the way grief reorganises time. The heptapod glyphs are gorgeous and the film's central idea — that another language could change how you experience loss — hits even harder knowing the ending. Villeneuve at his most controlled.",
        },
      },
      {
        film: "blade-runner-2049",
        daysAgo: 4,
        rating: 9.5,
        liked: true,
        tags: ["favorite", "science fiction"],
        review: {
          text: "A slow, oversized mood piece that somehow also works as a detective story. Every layer of haze and orange light is doing narrative work, and the quiet ending lands beautifully. It shouldn't work this well at 164 minutes.",
        },
      },
      {
        film: "hereditary",
        daysAgo: 8,
        rating: 8.5,
        liked: true,
        tags: ["horror", "favorite"],
        review: {
          text: "Hereditary gets under your skin with miniature houses and family dinners before it ever shows a ghost. Toni Collette is astonishing, and the final act commits completely to its terrible logic.",
        },
      },
      { film: "mad-max", daysAgo: 12, rating: 8.5, tags: ["action"] },
      { film: "interstellar", daysAgo: 19, rating: 8.5, liked: true, tags: ["science fiction"] },
      { film: "eeaao", daysAgo: 26, rating: 8, tags: ["science fiction"] },
      { film: "moonlight", daysAgo: 36, rating: 7.5, tags: ["drama"] },
      { film: "inception", daysAgo: 47, rating: 8.5, tags: ["heist"] },
      { film: "social-network", daysAgo: 59, rating: 8, tags: ["drama"] },
      { film: "whiplash", daysAgo: 74, rating: 8, tags: ["music"] },
      { film: "parasite", daysAgo: 92, rating: 8, tags: ["thriller"] },
    ],
    standaloneReviews: [],
    watchlist: [
      { film: "perfect-days", daysAgo: 5 },
      { film: "grand-budapest", daysAgo: 14 },
      { film: "godfather", daysAgo: 30 },
    ],
  },
  selin: {
    logs: [
      {
        film: "moonlight",
        daysAgo: 2,
        rating: 9,
        liked: true,
        tags: ["favorite", "drama"],
        review: {
          text: "Moonlight is so tender with its characters that even the hardest moments feel held. The final chapter in the diner is a masterclass in what people don't say to each other.",
        },
      },
      { film: "social-network", daysAgo: 7, rating: 8, tags: ["drama"] },
      { film: "portrait-lady", daysAgo: 14, rating: 9, liked: true, tags: ["favorite"] },
      { film: "past-lives", daysAgo: 23, rating: 8.5, tags: ["romance"] },
      { film: "grand-budapest", daysAgo: 31, rating: 8, tags: ["comedy"] },
      { film: "whiplash", daysAgo: 42, rating: 8.5, tags: ["music"] },
      { film: "hereditary", daysAgo: 57, rating: 7, tags: ["horror"] },
      { film: "eeaao", daysAgo: 75, rating: 8, tags: ["family"] },
    ],
    standaloneReviews: [
      {
        film: "perfect-days",
        daysAgo: 1,
        review: {
          text: "A film about the quiet dignity of a routine. Wenders lets the camera sit with Hirayama's small rituals until they become a whole life. I walked out wanting to buy a film camera and water my plants.",
        },
      },
    ],
    watchlist: [
      { film: "spirited-away", daysAgo: 3 },
      { film: "parasite", daysAgo: 9 },
      { film: "dark-knight", daysAgo: 22 },
    ],
  },
  siteadmin: {
    logs: [
      { film: "godfather", daysAgo: 20, rating: 9, liked: true, tags: ["classic"] },
      { film: "interstellar", daysAgo: 35, rating: 8, tags: ["science fiction"] },
    ],
    standaloneReviews: [],
    watchlist: [{ film: "parasite", daysAgo: 6 }],
  },
};
