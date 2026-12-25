export const enLanding = {
  hero: {
    heading: "Every watch, remembered.",
    kicker: "A diary for films and TV",
    kickerLateShow: "Late show · the projector's still warm",
    kickerRedRoom: "Holiday print · a diary for films and TV",
    ratingRocket: "give it a rocket rating from 1 to 10",
    ratingLight: "give it a light rating from 1 to 10",
    body: "Log what you watch, {{rating}}, track shows one episode at a time, and see what the people you follow are watching.",
    startDiary: "Start your diary, free",
    logIn: "Log in",
    browse: "Browse films and TV without an account →",
    meta: "Diary · Rockets · Reels · Feed",
    metaRedRoom: "Diary · Lights · Reels · Feed",
  },
  trending: {
    filmsHeading: "Trending on TMDB · Films",
    loadingFilms: "Loading trending films",
    filmsAria: "Trending films",
    tvHeading: "Trending · TV",
    loadingTv: "Loading trending TV",
    tvAria: "Trending TV",
  },
  specimen: {
    heading: "Your diary · Example",
    fallbackTitle: "A film you watched",
    days: {
      fri: "Fri 06",
      wed: "Wed 04",
      mon: "Mon 02",
    },
  },
} as const;

export type EnLanding = typeof enLanding;
