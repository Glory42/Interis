import { yearReviewSectionAvailability } from "@interis/core";
import type { YearReview } from "../api";
import type {
  CoverSlide,
  DirectorSlide,
  EmptySlide,
  EndSlide,
  GenreSlide,
  PersonaSlide,
  RhythmSlide,
  SpotlightSlide,
  StoryRankedTitle,
  StorySlide,
  TasteSlide,
  TimeMachineSlide,
  VolumeSlide,
  WordsSlide,
} from "./story.types";

const LABEL_KEYS = {
  cover: "yearReviewStory.slides.cover",
  volume: "yearReviewStory.slides.volume",
  topFilms: "yearReviewStory.slides.topFilms",
  topSeries: "yearReviewStory.slides.topSeries",
  titles: "yearReviewStory.slides.titles",
  spotlight: "yearReviewStory.slides.spotlight",
  genre: "yearReviewStory.slides.genre",
  director: "yearReviewStory.slides.director",
  timeMachine: "yearReviewStory.slides.timeMachine",
  rhythm: "yearReviewStory.slides.rhythm",
  taste: "yearReviewStory.slides.taste",
  words: "yearReviewStory.slides.words",
  persona: "yearReviewStory.slides.persona",
  empty: "yearReviewStory.slides.empty",
  end: "yearReviewStory.slides.end",
} as const;

const coverSlide = (review: YearReview): CoverSlide => ({
  kind: "cover",
  id: "cover",
  labelKey: LABEL_KEYS.cover,
  depth: review.depth,
  year: review.year,
  isPartialYear: review.isPartialYear,
  user: review.user,
  posterPaths: review.posterPaths,
});

const volumeSlide = (review: YearReview): VolumeSlide => ({
  kind: "volume",
  id: "volume",
  labelKey: LABEL_KEYS.volume,
  year: review.year,
  depth: review.depth,
  totals: review.totals,
  previousYear: review.previousYear,
  isPartialYear: review.isPartialYear,
});

const spotlightSlide = (review: YearReview): SpotlightSlide | null =>
  review.topFilm
    ? {
        kind: "spotlight",
        id: "spotlight",
        labelKey: LABEL_KEYS.spotlight,
        title: review.topFilm,
      }
    : null;

const genreSlide = (review: YearReview): GenreSlide => {
  const totalTitles = review.totals.films + review.totals.series;
  return {
    kind: "genre",
    id: "genre",
    labelKey: LABEL_KEYS.genre,
    totalTitles,
    genres: review.topGenres.map((genre) => ({
      ...genre,
      share: totalTitles > 0 ? genre.count / totalTitles : 0,
    })),
  };
};

const directorSlide = (review: YearReview): DirectorSlide | null => {
  const director = review.topDirectors[0];
  if (!director || review.directorTitles.length === 0) return null;
  return {
    kind: "director",
    id: "director",
    labelKey: LABEL_KEYS.director,
    director,
    titles: review.directorTitles,
  };
};

const timeMachineSlide = (review: YearReview): TimeMachineSlide | null => {
  if (review.viewingAge === null || review.pre1980Share === null) return null;
  return {
    kind: "time-machine",
    id: "time-machine",
    labelKey: LABEL_KEYS.timeMachine,
    viewingAge: review.viewingAge,
    pre1980Share: review.pre1980Share,
    decades: review.decades,
  };
};

const rhythmSlide = (review: YearReview): RhythmSlide => ({
  kind: "rhythm",
  id: "rhythm",
  labelKey: LABEL_KEYS.rhythm,
  months: review.months,
  busiestMonth: review.busiestMonth,
  busiestDay: review.busiestDay,
  longestStreak: review.longestStreak,
});

const tasteSlide = (review: YearReview): TasteSlide => ({
  kind: "taste",
  id: "taste",
  labelKey: LABEL_KEYS.taste,
  average: review.ratings.average,
  communityAverage: review.ratings.communityAverage,
  ratedLogs: review.ratings.ratedLogs,
  highRatings: review.highRatings,
  mostRewatched: review.mostRewatched,
});

const wordsSlide = (review: YearReview): WordsSlide => ({
  kind: "words",
  id: "words",
  labelKey: LABEL_KEYS.words,
  count: review.reviews.count,
  mostLiked: review.reviews.mostLiked,
  listsCreated: review.listsCreated,
  newFollowers: review.newFollowers,
});

const personaSlide = (review: YearReview): PersonaSlide | null =>
  review.persona
    ? {
        kind: "persona",
        id: "persona",
        labelKey: LABEL_KEYS.persona,
        persona: review.persona,
        totals: review.totals,
        posterPaths: review.posterPaths,
        viewingAge: review.viewingAge,
        pre1980Share: review.pre1980Share,
        longestStreak: review.longestStreak,
        distinctGenres: review.distinctGenres,
        distinctDirectors: review.distinctDirectors,
        reviewsCount: review.reviews.count,
        listsCreated: review.listsCreated,
        ratings: review.ratings,
      }
    : null;

const emptySlide = (review: YearReview): EmptySlide => ({
  kind: "empty",
  id: "empty",
  labelKey: LABEL_KEYS.empty,
  year: review.year,
  isPartialYear: review.isPartialYear,
  user: review.user,
});

const endSlide = (review: YearReview): EndSlide => ({
  kind: "end",
  id: "end",
  labelKey: LABEL_KEYS.end,
  totals: review.totals,
  goal: review.goal,
  isPartialYear: review.isPartialYear,
});

const byRank = (a: StoryRankedTitle, b: StoryRankedTitle) =>
  (b.rating ?? -1) - (a.rating ?? -1) ||
  b.logCount - a.logCount ||
  b.watchedDate.localeCompare(a.watchedDate);

const mixedTitles = (review: YearReview) =>
  [...review.topFilms, ...review.topSeries].sort(byRank).slice(0, 4);

// A thin year gets one strong beat after its titles; the persona wins if the
// year was strong enough for one.
const thinHighlight = (review: YearReview): StorySlide | null => {
  const availability = yearReviewSectionAvailability(review);
  const persona = personaSlide(review);
  if (persona) return persona;
  if (availability.timeMachine) {
    const slide = timeMachineSlide(review);
    if (slide) return slide;
  }
  if (availability.director) {
    const slide = directorSlide(review);
    if (slide) return slide;
  }
  if (review.topGenres.length > 0) return genreSlide(review);
  if (availability.rhythm) return rhythmSlide(review);
  if (availability.taste) return tasteSlide(review);
  if (availability.words) return wordsSlide(review);
  return null;
};

// The story's deck, in order. Pure: no React, no data fetching, no formatting
// beyond the genre shares and the mixed-title rank.
export const buildStory = (review: YearReview): StorySlide[] => {
  if (review.depth === "empty") return [emptySlide(review)];

  const slides: StorySlide[] = [coverSlide(review), volumeSlide(review)];

  if (review.depth === "thin") {
    const titles = mixedTitles(review);
    if (titles.length > 0) {
      slides.push({
        kind: "ranked-titles",
        id: "titles",
        labelKey: LABEL_KEYS.titles,
        scope: "mixed",
        titles,
        totalWatched: review.totals.films + review.totals.series,
      });
    }
    const highlight = thinHighlight(review);
    if (highlight) slides.push(highlight);
    slides.push(endSlide(review));
    return slides;
  }

  if (review.topFilms.length > 0) {
    slides.push({
      kind: "ranked-titles",
      id: "top-films",
      labelKey: LABEL_KEYS.topFilms,
      scope: "films",
      titles: review.topFilms,
      totalWatched: review.totals.films,
    });
  }
  const spotlight = spotlightSlide(review);
  if (spotlight) slides.push(spotlight);
  if (review.topSeries.length > 0) {
    slides.push({
      kind: "ranked-titles",
      id: "top-series",
      labelKey: LABEL_KEYS.topSeries,
      scope: "series",
      titles: review.topSeries,
      totalWatched: review.totals.series,
    });
  }
  const availability = yearReviewSectionAvailability(review);
  if (review.topGenres.length > 0) slides.push(genreSlide(review));
  if (availability.director) {
    const director = directorSlide(review);
    if (director) slides.push(director);
  }
  if (availability.timeMachine) {
    const timeMachine = timeMachineSlide(review);
    if (timeMachine) slides.push(timeMachine);
  }
  if (availability.rhythm) slides.push(rhythmSlide(review));
  if (availability.taste) slides.push(tasteSlide(review));
  if (availability.words) slides.push(wordsSlide(review));
  const persona = personaSlide(review);
  if (persona) slides.push(persona);
  slides.push(endSlide(review));
  return slides;
};

export { LABEL_KEYS as storySlideLabelKeys };
