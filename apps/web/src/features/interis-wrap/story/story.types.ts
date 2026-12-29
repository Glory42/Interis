import type { TranslationKey } from "@/features/locale/i18n";
import type { InterisWrap } from "../api";

export type StoryPersona = NonNullable<InterisWrap["persona"]>;
export type StoryRankedTitle = InterisWrap["topFilms"][number];
export type StorySpotlightTitle = NonNullable<InterisWrap["topFilm"]>;
export type StoryUser = InterisWrap["user"];
export type StoryTotals = InterisWrap["totals"];
export type StoryPreviousYear = InterisWrap["previousYear"];
export type StoryGoal = InterisWrap["goal"];
export type StoryMostLiked = InterisWrap["reviews"]["mostLiked"];
export type StoryMostRewatched = InterisWrap["mostRewatched"];
export type StoryDirector = InterisWrap["topDirectors"][number];
export type StoryDecade = InterisWrap["decades"][number];
export type StoryMonth = InterisWrap["months"][number];
export type StoryBusiestMonth = InterisWrap["busiestMonth"];
export type StoryBusiestDay = InterisWrap["busiestDay"];
export type StoryStreak = InterisWrap["longestStreak"];
export type StoryGenre = InterisWrap["topGenres"][number];

export type StorySlideId =
  | "cover"
  | "volume"
  | "top-films"
  | "top-series"
  | "titles"
  | "spotlight"
  | "genre"
  | "director"
  | "time-machine"
  | "rhythm"
  | "taste"
  | "words"
  | "persona"
  | "empty"
  | "end";

type StorySlideBase = {
  id: StorySlideId;
  labelKey: TranslationKey;
};

export type CoverSlide = StorySlideBase & {
  kind: "cover";
  id: "cover";
  depth: InterisWrap["depth"];
  year: number;
  isPartialYear: boolean;
  user: StoryUser;
  posterPaths: string[];
};

export type VolumeSlide = StorySlideBase & {
  kind: "volume";
  id: "volume";
  year: number;
  depth: InterisWrap["depth"];
  totals: StoryTotals;
  previousYear: StoryPreviousYear;
  isPartialYear: boolean;
};

export type RankedTitlesSlide = StorySlideBase & {
  kind: "ranked-titles";
  id: "top-films" | "top-series" | "titles";
  scope: "films" | "series" | "mixed";
  titles: StoryRankedTitle[];
  totalWatched: number;
};

export type SpotlightSlide = StorySlideBase & {
  kind: "spotlight";
  id: "spotlight";
  title: StorySpotlightTitle;
};

export type GenreSlide = StorySlideBase & {
  kind: "genre";
  id: "genre";
  genres: (StoryGenre & { share: number })[];
  totalTitles: number;
};

export type DirectorSlide = StorySlideBase & {
  kind: "director";
  id: "director";
  director: StoryDirector;
  titles: InterisWrap["directorTitles"];
};

export type TimeMachineSlide = StorySlideBase & {
  kind: "time-machine";
  id: "time-machine";
  viewingAge: number;
  pre1980Share: number;
  decades: StoryDecade[];
};

export type RhythmSlide = StorySlideBase & {
  kind: "rhythm";
  id: "rhythm";
  months: StoryMonth[];
  busiestMonth: StoryBusiestMonth;
  busiestDay: StoryBusiestDay;
  longestStreak: StoryStreak;
};

export type TasteSlide = StorySlideBase & {
  kind: "taste";
  id: "taste";
  average: number | null;
  communityAverage: number | null;
  ratedLogs: number;
  highRatings: number;
  mostRewatched: StoryMostRewatched;
};

export type WordsSlide = StorySlideBase & {
  kind: "words";
  id: "words";
  count: number;
  mostLiked: StoryMostLiked;
  listsCreated: number;
  newFollowers: number;
};

export type PersonaSlide = StorySlideBase & {
  kind: "persona";
  id: "persona";
  persona: StoryPersona;
  totals: StoryTotals;
  posterPaths: string[];
  viewingAge: InterisWrap["viewingAge"];
  pre1980Share: InterisWrap["pre1980Share"];
  longestStreak: StoryStreak;
  distinctGenres: number;
  distinctDirectors: number;
  reviewsCount: number;
  listsCreated: number;
  ratings: InterisWrap["ratings"];
};

export type EmptySlide = StorySlideBase & {
  kind: "empty";
  id: "empty";
  year: number;
  isPartialYear: boolean;
  user: StoryUser;
};

export type EndSlide = StorySlideBase & {
  kind: "end";
  id: "end";
  totals: StoryTotals;
  goal: StoryGoal;
  isPartialYear: boolean;
};

export type StorySlide =
  | CoverSlide
  | VolumeSlide
  | RankedTitlesSlide
  | SpotlightSlide
  | GenreSlide
  | DirectorSlide
  | TimeMachineSlide
  | RhythmSlide
  | TasteSlide
  | WordsSlide
  | PersonaSlide
  | EmptySlide
  | EndSlide;

export type StorySlideKind = StorySlide["kind"];

export type StoryActions = {
  begin: () => void;
  next: () => void;
  previous: () => void;
  togglePause: () => void;
  share: () => void;
  replay: () => void;
  isPaused: boolean;
  reducedMotion: boolean;
};
