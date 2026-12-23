import type { UserKey } from "./accounts-data";
import type { FilmKey } from "./catalog-films-data";
import type { SeriesKey } from "./catalog-series-data";

export type SeedListEntrySpec =
  | { film: FilmKey; note?: string; addedBy?: UserKey }
  | { series: SeriesKey; note?: string; addedBy?: UserKey };

export type SeedListCollaboratorSpec = {
  user: UserKey;
  status: "accepted" | "invited";
  daysAgo: number;
};

export type SeedListSpec = {
  slug: string;
  owner: UserKey;
  title: string;
  description: string;
  isRanked: boolean;
  isPublic: boolean;
  createdAtDaysAgo: number;
  updatedAtDaysAgo: number;
  entries: SeedListEntrySpec[];
  likes: UserKey[];
  collaborators?: SeedListCollaboratorSpec[];
};

export const LISTS: SeedListSpec[] = [
  {
    slug: "comfort-cinema",
    owner: "demo",
    title: "Comfort Cinema",
    description: "Films and shows I put on when the world is too loud.",
    isRanked: false,
    isPublic: true,
    createdAtDaysAgo: 75,
    updatedAtDaysAgo: 20,
    entries: [
      { film: "spirited-away", note: "The train scene, every time." },
      { series: "fleabag", note: "Season 2 is perfect television." },
      { film: "grand-budapest", note: "Pink, precise and very kind." },
      { film: "perfect-days", note: "A deep breath in film form." },
    ],
    likes: ["elif", "zeynep", "selin"],
  },
  {
    slug: "scifi-ranked",
    owner: "demo",
    title: "Sci-Fi, Ranked",
    description: "From dream logic to desert planets. My personal canon.",
    isRanked: true,
    isPublic: true,
    createdAtDaysAgo: 50,
    updatedAtDaysAgo: 12,
    entries: [
      { film: "inception", note: "The heist that keeps giving." },
      { film: "arrival", note: "Language as a love story." },
      { film: "blade-runner-2049", note: "Orange dust and quiet questions." },
      { film: "interstellar", note: "Docking scene supremacy." },
      { film: "eeaao", note: "Chaos with a warm centre." },
      { film: "mad-max", note: "Pure kinetic storytelling." },
    ],
    likes: ["can", "zeynep", "mert", "selin"],
  },
  {
    slug: "private-shortlist",
    owner: "demo",
    title: "Weekend Shortlist",
    description: "Private notes for whatever I should finally press play on.",
    isRanked: false,
    isPublic: false,
    createdAtDaysAgo: 15,
    updatedAtDaysAgo: 5,
    entries: [
      { film: "social-network" },
      { film: "dark-knight" },
      { series: "leftovers" },
    ],
    likes: [],
  },
  {
    slug: "quietly-devastating",
    owner: "elif",
    title: "Quietly Devastating",
    description: "For when you want to be wrecked very gently.",
    isRanked: true,
    isPublic: true,
    createdAtDaysAgo: 42,
    updatedAtDaysAgo: 9,
    entries: [
      { film: "portrait-lady", note: "The page-turn heard around the world." },
      { film: "moonlight", note: "Blue light and long glances." },
      { film: "past-lives", note: "The life you didn't choose." },
      { film: "la-la-land", note: "That final montage." },
      { series: "fleabag", note: "Laughing so you don't cry." },
    ],
    likes: ["demo", "zeynep", "selin"],
  },
  {
    slug: "cozy-rewatch-club",
    owner: "elif",
    title: "Cozy Rewatch Club",
    description: "A shared shelf of things we can put on with zero decisions.",
    isRanked: false,
    isPublic: true,
    createdAtDaysAgo: 32,
    updatedAtDaysAgo: 15,
    entries: [
      { film: "spirited-away", note: "No bad days for this one.", addedBy: "demo" },
      { film: "grand-budapest", note: "A pastel pick-me-up." },
      { series: "the-bear", note: "Loud, but it feels like home." },
      { series: "fleabag", note: "Short and sharp." },
    ],
    likes: ["demo", "zeynep"],
    collaborators: [
      { user: "demo", status: "accepted", daysAgo: 29 },
      { user: "mert", status: "invited", daysAgo: 3 },
    ],
  },
  {
    slug: "crime-and-consequence",
    owner: "mert",
    title: "Crime & Consequence",
    description: "Families, bad decisions and the long shadow they cast.",
    isRanked: true,
    isPublic: true,
    createdAtDaysAgo: 60,
    updatedAtDaysAgo: 18,
    entries: [
      { film: "godfather", note: "The original and still the best." },
      { film: "pulp-fiction", note: "A structure you can set your watch by." },
      { film: "dark-knight", note: "Crime film in a cape." },
      { film: "parasite", note: "Class war with perfect timing." },
      { series: "breaking-bad", note: "Ego as a force of nature." },
      { series: "chernobyl", note: "The cost of lies." },
    ],
    likes: ["demo", "can", "elif"],
  },
  {
    slug: "big-feelings",
    owner: "zeynep",
    title: "Stories for Big Feelings",
    description: "Bright, strange and tender things to watch when you need to feel everything.",
    isRanked: true,
    isPublic: true,
    createdAtDaysAgo: 45,
    updatedAtDaysAgo: 14,
    entries: [
      { film: "spirited-away", note: "Always number one." },
      { series: "arcane", note: "Sisters and paint-bright cities." },
      { film: "eeaao", note: "Googly eyes forever." },
      { film: "grand-budapest", note: "A storybook with teeth." },
      { series: "the-bear", note: "For the family you choose." },
    ],
    likes: ["demo", "elif", "selin"],
  },
  {
    slug: "neon-and-dread",
    owner: "can",
    title: "Neon & Dread",
    description: "Timelines, replicants and things hiding in the dark.",
    isRanked: true,
    isPublic: true,
    createdAtDaysAgo: 43,
    updatedAtDaysAgo: 8,
    entries: [
      { film: "blade-runner-2049", note: "The best-looking film of its decade." },
      { film: "arrival", note: "Grief as a language." },
      { film: "hereditary", note: "Bring a pillow to hide behind." },
      { film: "mad-max", note: "Adrenaline, perfectly cut." },
      { series: "dark", note: "Bring a whiteboard." },
      { series: "severance", note: "Office horror with a great elevator." },
      { series: "leftovers", note: "Let the mystery be." },
    ],
    likes: ["demo", "mert", "zeynep"],
  },
  {
    slug: "slow-cinema",
    owner: "selin",
    title: "Slow Cinema",
    description: "Films that take their time and reward you for staying.",
    isRanked: false,
    isPublic: true,
    createdAtDaysAgo: 35,
    updatedAtDaysAgo: 16,
    entries: [
      { film: "perfect-days", note: "A whole life in a commute." },
      { film: "portrait-lady", note: "Every glance lasts a minute." },
      { film: "moonlight", note: "Quiet and enormous." },
      { film: "past-lives", note: "The pauses do the talking." },
      { series: "leftovers", note: "Slow-burn grief, beautifully told." },
    ],
    likes: ["demo", "elif", "zeynep", "can"],
  },
  {
    slug: "staff-picks",
    owner: "siteadmin",
    title: "Staff Picks",
    description: "A small starter shelf for anyone new to Interis.",
    isRanked: false,
    isPublic: true,
    createdAtDaysAgo: 90,
    updatedAtDaysAgo: 30,
    entries: [
      { film: "godfather" },
      { film: "spirited-away" },
      { series: "breaking-bad" },
      { series: "fleabag" },
    ],
    likes: ["demo", "elif", "mert", "zeynep", "can", "selin"],
  },
];
