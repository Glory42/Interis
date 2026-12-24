import type { FilmKey } from "./catalog-films-data";
import type { SeriesKey } from "./catalog-series-data";

export const SEED_EMAIL_DOMAIN = "seed.interis.local";
export const SEED_PASSWORD = "interis-demo";
export const SEED_SECURITY_QUESTION = "What was your first pet's name?";
export const SEED_SECURITY_ANSWER = "interis";

export const USER_KEYS = ["demo", "elif", "mert", "zeynep", "can", "selin", "siteadmin"] as const;

export type UserKey = (typeof USER_KEYS)[number];

export type SeedGoalDefinition = {
  yearOffset: number;
  targetFilms?: number | null;
  targetSeries?: number | null;
};

export type SeedAccountDefinition = {
  key: UserKey;
  username: string;
  displayUsername: string;
  name: string;
  email: string;
  joinedDaysAgo: number;
  onboardingDaysAgo: number;
  bio: string;
  location: string;
  favoriteGenres: string[];
  socials: Record<string, string>;
  themeId: string;
  secretThemeUnlocked?: boolean;
  isAdmin?: boolean;
  topFilms: FilmKey[];
  topSeries: SeriesKey[];
  goals: SeedGoalDefinition[];
};

export const ACCOUNTS: SeedAccountDefinition[] = [
  {
    key: "demo",
    username: "demo",
    displayUsername: "Demo",
    name: "Demo Cinephile",
    email: `demo@${SEED_EMAIL_DOMAIN}`,
    joinedDaysAgo: 120,
    onboardingDaysAgo: 119,
    bio: "Chasing the feeling of a perfect final shot. Sci-fi, quiet dramas and anything with a good score.",
    location: "Istanbul, Türkiye",
    favoriteGenres: ["Drama", "Science Fiction", "Thriller", "Animation"],
    socials: {
      instagram: "https://www.instagram.com/demo.films",
      letterboxd: "https://letterboxd.com/demo",
      website: "https://demo.example.com",
    },
    themeId: "rose-pine",
    topFilms: ["inception", "parasite", "spirited-away", "portrait-lady"],
    topSeries: ["breaking-bad", "fleabag", "severance", "arcane"],
    goals: [
      { yearOffset: 0, targetFilms: 52, targetSeries: 12 },
      { yearOffset: -1, targetFilms: 40, targetSeries: 8 },
    ],
  },
  {
    key: "elif",
    username: "elif",
    displayUsername: "Elif",
    name: "Elif Yılmaz",
    email: `elif@${SEED_EMAIL_DOMAIN}`,
    joinedDaysAgo: 105,
    onboardingDaysAgo: 104,
    bio: "Period dramas, messy women and long walks afterwards. Will always defend a slow first act.",
    location: "Ankara, Türkiye",
    favoriteGenres: ["Drama", "Romance", "Comedy", "Music"],
    socials: {
      x: "https://x.com/elifkaya",
      letterboxd: "https://letterboxd.com/elif",
    },
    themeId: "nitrate",
    topFilms: ["portrait-lady", "past-lives", "moonlight", "la-la-land"],
    topSeries: ["fleabag", "the-bear", "breaking-bad"],
    goals: [
      { yearOffset: 0, targetFilms: 30, targetSeries: 6 },
      { yearOffset: -1, targetFilms: 25 },
    ],
  },
  {
    key: "mert",
    username: "mert",
    displayUsername: "Mert",
    name: "Mert Demir",
    email: `mert@${SEED_EMAIL_DOMAIN}`,
    joinedDaysAgo: 98,
    onboardingDaysAgo: 97,
    bio: "Crime sagas, courtroom monologues and a yearly Godfather rewatch. Letterboxd refugee.",
    location: "Izmir, Türkiye",
    favoriteGenres: ["Crime", "Thriller", "Drama", "History"],
    socials: {
      letterboxd: "https://letterboxd.com/mertdemir",
      reddit: "https://www.reddit.com/user/mertdemir",
    },
    themeId: "null-log",
    topFilms: ["godfather", "pulp-fiction", "dark-knight", "parasite"],
    topSeries: ["breaking-bad", "chernobyl", "the-bear"],
    goals: [{ yearOffset: 0, targetFilms: 24, targetSeries: 6 }],
  },
  {
    key: "zeynep",
    username: "zeynep",
    displayUsername: "Zeynep",
    name: "Zeynep Arslan",
    email: `zeynep@${SEED_EMAIL_DOMAIN}`,
    joinedDaysAgo: 92,
    onboardingDaysAgo: 91,
    bio: "Animation is not a genre. Collecting stories for big feelings and brighter colours.",
    location: "Bursa, Türkiye",
    favoriteGenres: ["Animation", "Fantasy", "Family", "Comedy"],
    socials: {
      instagram: "https://www.instagram.com/zeynep.draws",
      youtube: "https://www.youtube.com/@zeynepdraws",
    },
    themeId: "this-is-cinema",
    topFilms: ["spirited-away", "eeaao", "grand-budapest", "moonlight"],
    topSeries: ["arcane", "fleabag", "the-bear"],
    goals: [{ yearOffset: 0, targetFilms: 20, targetSeries: 8 }],
  },
  {
    key: "can",
    username: "can",
    displayUsername: "Can",
    name: "Can Öztürk",
    email: `can@${SEED_EMAIL_DOMAIN}`,
    joinedDaysAgo: 88,
    onboardingDaysAgo: 87,
    bio: "Neon, dread and time loops. If there's a timeline diagram in the extras, I'm in.",
    location: "Istanbul, Türkiye",
    favoriteGenres: ["Science Fiction", "Horror", "Mystery", "Thriller"],
    socials: {
      x: "https://x.com/can_ozturk",
      github: "https://github.com/canozturk",
    },
    themeId: "rose-pine",
    topFilms: ["arrival", "blade-runner-2049", "hereditary", "mad-max"],
    topSeries: ["dark", "severance", "leftovers"],
    goals: [{ yearOffset: 0, targetFilms: 36, targetSeries: 10 }],
  },
  {
    key: "selin",
    username: "selin",
    displayUsername: "Selin",
    name: "Selin Aksoy",
    email: `selin@${SEED_EMAIL_DOMAIN}`,
    joinedDaysAgo: 75,
    onboardingDaysAgo: 74,
    bio: "Slow films, documentaries and a notebook full of overheard dialogue. Arthouse regular.",
    location: "Istanbul, Türkiye",
    favoriteGenres: ["Documentary", "Drama", "History", "Music"],
    socials: {
      website: "https://selinaksoy.example.com",
      mastodon: "https://mastodon.social/@selin",
    },
    themeId: "red-room",
    secretThemeUnlocked: true,
    topFilms: ["perfect-days", "moonlight", "portrait-lady", "past-lives"],
    topSeries: ["leftovers", "chernobyl"],
    goals: [{ yearOffset: 0, targetFilms: 15 }],
  },
  {
    key: "siteadmin",
    username: "siteadmin",
    displayUsername: "Site Admin",
    name: "Interis Admin",
    email: `admin@${SEED_EMAIL_DOMAIN}`,
    joinedDaysAgo: 140,
    onboardingDaysAgo: 139,
    bio: "Keeping the lights on and the archive tidy.",
    location: "Remote",
    favoriteGenres: ["Drama", "Comedy"],
    socials: { website: "https://interis.gorkemkaryol.dev" },
    themeId: "nitrate",
    isAdmin: true,
    topFilms: ["godfather", "parasite"],
    topSeries: ["breaking-bad"],
    goals: [],
  },
];
