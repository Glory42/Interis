// Pure Year in Review rules shared by the API, web page and story deck.

export const YEAR_REVIEW_MIN_YEAR = 2000;

export const DIRECTOR_TITLES_MIN_WATCHES = 2;

// The current calendar year in UTC, the latest one with a Year in Review.
export const currentYearReviewYear = (now = new Date()): number => now.getUTCFullYear();

export const isValidYearReviewYear = (year: number, now = new Date()): boolean =>
  Number.isInteger(year) &&
  year >= YEAR_REVIEW_MIN_YEAR &&
  year <= currentYearReviewYear(now);

export const parseYearReviewYearParam = (value: string, now = new Date()): number | null => {
  if (!/^\d{4}$/.test(value)) {
    return null;
  }
  const year = Number(value);
  return isValidYearReviewYear(year, now) ? year : null;
};

export type YearReviewSectionAvailability = {
  director: boolean;
  timeMachine: boolean;
  rhythm: boolean;
  taste: boolean;
  words: boolean;
};

type YearReviewSectionInput = {
  topDirectors: readonly { count: number }[];
  directorTitles: readonly unknown[];
  viewingAge: number | null;
  pre1980Share: number | null;
  logsPerDay: readonly unknown[];
  ratings: { average: number | null };
  mostRewatched: unknown | null;
  reviews: { count: number };
  listsCreated: number;
  newFollowers: number;
};

// One eligibility rule set for the sections the stats page and story deck can show.
export const yearReviewSectionAvailability = (
  review: YearReviewSectionInput,
): YearReviewSectionAvailability => {
  const director = review.topDirectors[0];
  return {
    director:
      director !== undefined &&
      director.count >= DIRECTOR_TITLES_MIN_WATCHES &&
      review.directorTitles.length > 0,
    timeMachine: review.viewingAge !== null && review.pre1980Share !== null,
    rhythm: review.logsPerDay.length > 0,
    taste: review.ratings.average !== null || review.mostRewatched !== null,
    words: review.reviews.count > 0 || review.listsCreated > 0 || review.newFollowers > 0,
  };
};
