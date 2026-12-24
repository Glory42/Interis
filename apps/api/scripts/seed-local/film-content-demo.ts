import type { FilmContentSpec } from "./film-content-data";

export const DEMO_FILM_CONTENT: FilmContentSpec = {
    logs: [
      {
        film: "inception",
        daysAgo: 0,
        rating: 10,
        rewatch: true,
        liked: true,
        note: "Still the cleanest dream logic in a blockbuster. The hotel hallway and the kick sequence never get old.",
        tags: ["rewatch", "favorite"],
        review: {
          text: "Inception is a machine that runs on pure momentum: exposition becomes architecture, and every layer of the dream is a chance to raise the stakes. On a rewatch I keep noticing how much of Cobb's guilt is staged in the editing before anyone says it out loud. The final top is a great button, but the real magic is how the film makes the audience complicit in needing a definitive answer.",
        },
      },
      {
        film: "parasite",
        daysAgo: 1,
        rating: 9.5,
        liked: true,
        tags: ["favorite", "bong"],
        review: {
          text: "Bong builds the house like a trapdoor: every staircase is a class marker and every joke has a blade tucked inside it. The turn from comedy to something much colder happened exactly when it needed to, and the ending lands like a held breath finally let out.",
        },
      },
      {
        film: "perfect-days",
        daysAgo: 3,
        rating: 9,
        note: "Watched on a Sunday morning with coffee. The soundtrack is going straight into rotation.",
        tags: ["slow cinema", "sunday"],
      },
      {
        film: "spirited-away",
        daysAgo: 6,
        rating: 9,
        liked: true,
        tags: ["favorite", "animation"],
        review: {
          text: "Every time I revisit Spirited Away, I am amazed by how much of it works without explanation. The bathhouse is a whole universe of rules and hangers-on, and Chihiro survives it by learning to pay attention. The train ride across the water is one of the most generous sequences ever animated.",
        },
      },
      {
        film: "arrival",
        daysAgo: 9,
        rating: 9.5,
        liked: true,
        tags: ["science fiction", "favorite"],
        review: {
          text: "Arrival trusts its audience to sit in the grief before the puzzle resolves itself. Amy Adams carries the whole film in small glances, and the reveal re-contextualises every quiet scene that came before. Few modern sci-fi films feel this human.",
        },
      },
      {
        film: "blade-runner-2049",
        daysAgo: 13,
        rating: 8.5,
        note: "The orange wasteland sequence on the biggest screen possible, please.",
        tags: ["science fiction", "visuals"],
      },
      {
        film: "portrait-lady",
        daysAgo: 17,
        rating: 8.5,
        liked: true,
        tags: ["drama", "rewatch"],
        review: {
          text: "A film about looking and being looked at, shot with such patience that the smallest gesture carries a whole conversation. The final page-turn devastated me all over again.",
        },
      },
      {
        film: "grand-budapest",
        daysAgo: 22,
        rating: 8,
        tags: ["comedy", "with friends"],
      },
      {
        film: "eeaao",
        daysAgo: 28,
        rating: 9,
        liked: true,
        tags: ["favorite", "with friends"],
      },
      {
        film: "moonlight",
        daysAgo: 34,
        rating: 8,
        tags: ["drama", "late night"],
      },
      {
        film: "whiplash",
        daysAgo: 40,
        rating: 9,
        liked: true,
        tags: ["music", "favorite"],
      },
      {
        film: "interstellar",
        daysAgo: 48,
        rating: 8.5,
        rewatch: true,
        tags: ["rewatch", "science fiction"],
      },
      {
        film: "godfather",
        daysAgo: 55,
        rating: 9.5,
        tags: ["crime", "classic"],
      },
      {
        film: "past-lives",
        daysAgo: 63,
        rating: 8,
        tags: ["drama", "romance"],
      },
      {
        film: "hereditary",
        daysAgo: 72,
        rating: 7.5,
        tags: ["horror", "late night"],
      },
      {
        film: "mad-max",
        daysAgo: 85,
        rating: 8,
        rewatch: true,
        tags: ["rewatch", "action"],
      },
      {
        film: "la-la-land",
        daysAgo: 98,
        rating: 8,
        tags: ["music", "romance"],
      },
      {
        film: "pulp-fiction",
        daysAgo: 110,
        rating: 8.5,
        rewatch: true,
        tags: ["rewatch", "crime"],
      },
    ],
    standaloneReviews: [],
    watchlist: [
      { film: "social-network", daysAgo: 1 },
      { film: "dark-knight", daysAgo: 4 },
    ],
  };
